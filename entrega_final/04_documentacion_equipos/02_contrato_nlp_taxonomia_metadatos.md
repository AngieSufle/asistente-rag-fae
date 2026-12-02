# Contrato NLP — Taxonomía, metadatos y recuperación

> Para el equipo de NLP / vectorización. Define **qué debe entregar la ingesta** y **cómo debe responder la recuperación** para que el resto del sistema funcione. Se basa en la Solemne II y en las secciones 5 y 9 del documento formal de requerimientos (COR-01 a COR-11).

## 1. Taxonomía (fija)

Se usa la taxonomía de 5 categorías de la Solemne II. **No usar** la de 4 categorías del mockup HTML (su CAT-04 era "Requisitos y Postulación" y no existía CAT-05).

| ID | Categoría | Incluye |
| --- | --- | --- |
| `CAT-01` | Marco normativo y técnico | Leyes 21.302, 21.430, 21.760; directrices ONU; orientaciones técnicas y resoluciones del SPE |
| `CAT-02` | Autocuidado y bienestar del cuidador | Estrés parental, burnout, trauma secundario, duelo de la familia, redes de apoyo |
| `CAT-03` | Transiciones y adopción | Egreso, tránsito a familia adoptiva o de origen, plan de enlace, continuidad de vínculos |
| `CAT-04` | Preparación previa y formación | Requisitos, postulación, preacogimiento, habilidades parentales, **crianza práctica** |
| `CAT-05` | Experiencia y perspectiva del NNA | Vivencias, estabilidad, regulación emocional, impacto de transiciones |

**Dónde va la crianza práctica** (pataletas, sueño, límites, desregulación): `CAT-04`, salvo que el texto trate la experiencia del niño (`CAT-05`).

### Ojo con el script de ejemplo de la Solemne II

- Asigna la categoría por palabras clave en la columna "Sección" y **cae en `CAT-03` por defecto**. Un documento mal clasificado contamina las búsquedas filtradas. Recomendación: que la categoría venga **como metadato explícito** (asignado al cargar, revisable por el curador, HU-37) y usar las palabras clave solo como sugerencia inicial.
- Solo procesa la hoja "Transiciones y adopción". Las matrices son **resúmenes de estudios**; el corpus real debe incluir **textos completos** (COR-03, COR-05).

## 2. Metadatos obligatorios por documento (COR-06)

```json
{
  "doc_id": "obs-2024-pais-que-se-forma",
  "titulo": "Familias de acogida: un país que se forma para cuidar y proteger",
  "autores": ["Cereceda, M.", "Moyano, M. V.", "Blanco, V.", "Salazar, M.", "Zambrano, V."],
  "anio": 2024,
  "pais": "Chile",
  "tipo_fuente": "observatorio",
  "categoria_id": "CAT-04",
  "prioridad": 1,
  "vigencia": "vigente | diferida | derogada",
  "nota_vigencia": "Ej.: Ley 21.760 — vigencia diferida hasta la publicación de su reglamento",
  "idioma": "es",
  "url": "https://...",
  "licencia": "publica | autorizada_por_autor | otra",
  "version": 1,
  "activo": true,
  "fecha_ingesta": "2026-11-03"
}
```

Valores posibles de `tipo_fuente`: `observatorio`, `normativa`, `orientacion_tecnica`, `investigacion_nacional`, `iberoamericana`, `internacional`, `guia_practica`.

**Publicaciones del Observatorio disponibles (COR-05):**

| `doc_id` sugerido | Referencia | Categoría sugerida |
| --- | --- | --- |
| `obs-2024-pais-que-se-forma` | Cereceda, Moyano, Blanco, Salazar y Zambrano (2024). *Familias de acogida: un país que se forma para cuidar y proteger*. Capítulo V del informe del II Congreso de Políticas Públicas Profamilia. Reporta el estudio de necesidades formativas USS de 2022. | `CAT-04` (con secciones de `CAT-03` sobre desvinculación) |
| `obs-2026-acogida-a-adopcion` | Blanco-Castro, Moyano Yugovic, Cereceda Martínez, Salazar-Muñoz, Osorio Carvajal y Zambrano Lizama (2026). *De familias de acogida a familias de adopción: experiencias en Chile*. Familia, 64, 149–168. https://doi.org/10.36576/2660-9525.64.149 | `CAT-03` |

Pendientes con la contraparte: *Consideraciones generales para una transición respetuosa* y el estudio de familias de acogida sin vínculo previo.

> Ojo: el capítulo de 2024 viene dentro de un informe de ~200 páginas con otros temas. Ingerir **solo el capítulo V**. El artículo de 2026 es un PDF escaneado sin capa de texto: hay que pasarlo por OCR en español antes de fragmentarlo.

**Prioridad (COR-04):** `1` Observatorio/USS · `2` normativa y orientaciones técnicas chilenas · `3` investigación chilena · `4` iberoamericana · `5` internacional. Se usa para **desempatar** entre fragmentos de similitud parecida, no para excluir.

## 3. Fragmentos (chunks)

### Encabezado de contexto (COR-07)

Cada fragmento se vectoriza **con** un encabezado, siguiendo la idea de "chunk semántico enriquecido" de la Solemne II:

```text
[Fuente]: {titulo} — {autores} ({anio}), {pais}
[Categoría]: {categoria_id} {nombre_categoria}
[Sección]: {seccion_del_documento}
[Contenido]:
{texto_del_fragmento}
```

### Recomendaciones de tamaño (a validar con el set de evaluación)

- Textos completos: fragmentos de 400 a 800 tokens con solapamiento de ~10–15%, cortando en límites de párrafo o sección.
- Filas de matrices bibliográficas: **una fila = un fragmento**, como en la Solemne II.
- Ajustar según los resultados del set de evaluación (recuperación en top-5 ≥ 80%).

## 4. Esquema de base de datos sugerido

Extiende la tabla `vectores_rag_fae` de la Solemne II separando documentos y fragmentos, para poder **retirar o recategorizar un documento sin re-vectorizar** (HU-37, HU-38).

```sql
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE documentos (
    doc_id        VARCHAR(80) PRIMARY KEY,
    titulo        TEXT NOT NULL,
    autores       TEXT[],
    anio          INT,
    pais          VARCHAR(60),
    tipo_fuente   VARCHAR(40) NOT NULL,
    categoria_id  VARCHAR(10) NOT NULL CHECK (categoria_id IN ('CAT-01','CAT-02','CAT-03','CAT-04','CAT-05')),
    prioridad     SMALLINT NOT NULL CHECK (prioridad BETWEEN 1 AND 5),
    vigencia      VARCHAR(10) NOT NULL DEFAULT 'vigente' CHECK (vigencia IN ('vigente','diferida','derogada')),
    nota_vigencia TEXT,
    idioma        VARCHAR(5) DEFAULT 'es',
    url           TEXT,
    licencia      VARCHAR(30) NOT NULL,
    version       INT NOT NULL DEFAULT 1,
    activo        BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_ingesta TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE fragmentos (
    id            SERIAL PRIMARY KEY,
    doc_id        VARCHAR(80) NOT NULL REFERENCES documentos(doc_id) ON DELETE CASCADE,
    posicion      INT NOT NULL,          -- orden dentro del documento (COR-11)
    seccion       TEXT,
    page_content  TEXT NOT NULL,         -- encabezado + texto
    tramo_edad    VARCHAR(10)[],         -- opcional: '0-2','3-5','6-11','12-17' (HU-28)
    embedding     VECTOR(1024) NOT NULL  -- BAAI/bge-m3 (ver nota bajo el esquema)
);

CREATE INDEX ON fragmentos USING hnsw (embedding vector_cosine_ops);
CREATE INDEX ON fragmentos (doc_id);
```

**Modelo de embeddings: BAAI/bge-m3 (1024 dimensiones).** Es el modelo definido en la guía de arquitectura del grupo: abierto, sin costo por token, multilingüe y sin enviar textos a terceros. **Ojo:** el script de ejemplo de la Solemne II usa `text-embedding-3-small` de OpenAI con `VECTOR(1536)`; al implementar, reemplazar la función `generar_embedding` por BGE-M3 (por ejemplo, con `sentence-transformers` o `FlagEmbedding`) y crear la columna con `VECTOR(1024)`. La consulta debe vectorizarse con el **mismo** modelo que los fragmentos: mezclar modelos rompe la búsqueda. Si en el futuro se cambia de modelo, hay que re-vectorizar todo el corpus.

`tramo_edad` es opcional: si el texto trata explícitamente una edad, etiquetarla mejora HU-28. Si no se puede etiquetar, la personalización se hace solo en el prompt de generación.

## 5. Contrato de recuperación

El orquestador llama a la recuperación así (formato orientativo; el lenguaje y framework lo decide desarrollo):

**Entrada**

```json
{
  "consulta": "mi niño de 4 años hace pataletas en la noche",
  "top_k": 5,
  "umbral_similitud": 0.75,
  "filtros": {
    "categorias": ["CAT-04", "CAT-05"],
    "solo_activos": true,
    "tramo_edad": "3-5"
  }
}
```

**Salida**

```json
{
  "evidencia_suficiente": true,
  "fragmentos": [
    {
      "fragmento_id": 1834,
      "doc_id": "obs-2022-necesidades-formativas",
      "titulo": "…",
      "autores": ["…"],
      "anio": 2022,
      "categoria_id": "CAT-04",
      "vigencia": "vigente",
      "nota_vigencia": null,
      "url": "https://…",
      "posicion": 12,
      "similitud": 0.83,
      "texto": "…"
    }
  ]
}
```

Reglas:

- `evidencia_suficiente = false` si **ningún** fragmento supera `umbral_similitud` → el generador **no responde con contenido** y activa HU-03.
- Solo documentos con `activo = true`.
- Siempre devolver `vigencia` y `nota_vigencia` (HU-04).
- `umbral_similitud` y `top_k` vienen de configuración (HU-48). Los valores del ejemplo son **iniciales** y se calibran con el set de evaluación.
- **Los canales de emergencia nunca se recuperan del corpus** (COR-10): vienen de la tabla de configuración que gestiona el curador.

## 6. Flujo de ingesta

```mermaid
sequenceDiagram
    participant C as Curador (o script)
    participant B as Backoffice
    participant I as Ingesta NLP
    participant DB as PostgreSQL + pgvector
    C->>B: Documento + metadatos obligatorios
    B->>B: Valida metadatos (HU-36)
    B->>I: Encola documento
    I->>I: Extrae texto, limpia (regex), divide en fragmentos
    I->>I: Agrega encabezado de contexto
    I->>I: Genera embeddings
    I->>DB: Inserta documento y fragmentos
    I-->>B: Estado: procesado o error con detalle
    Note over B,DB: Una versión nueva marca la anterior activo = false (HU-38)
```

## 7. Cómo saber que la ingesta está bien

Correr el set de evaluación (`03_golden_set_evaluacion.md`) y revisar:

| Métrica | Meta |
| --- | --- |
| Preguntas verde/amarillo con la categoría esperada entre los 5 primeros fragmentos | ≥ 80% |
| Preguntas "sin evidencia" con `evidencia_suficiente = false` | ≥ 90% |
| Cobertura: al menos una pregunta respondible por categoría | 5 de 5 |
