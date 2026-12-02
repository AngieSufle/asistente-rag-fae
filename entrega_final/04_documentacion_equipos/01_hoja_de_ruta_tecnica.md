# Hoja de ruta técnica — Asistente RAG Familias de Acogida

> Documento interno para los equipos técnicos del curso. **No forma parte del documento formal de requerimientos** que se entrega al profesor y a la contraparte. Allí todas las historias tienen el mismo peso; aquí se define **en qué orden construirlas** para que, si el tiempo se acaba, lo construido esté terminado y el sistema funcione.

## La regla

1. Se construye por **capas**. Cada capa deja el sistema **desplegable y funcionando por sí solo**.
2. **No se empieza una capa hasta cerrar la anterior** según la Definición de Hecho (sección 10 del documento formal).
3. Si una capa no alcanza a terminarse, lo que esté a medias **se oculta** detrás de una bandera de configuración (*feature flag*) y no se muestra al usuario. Mejor una funcionalidad menos que una funcionalidad rota.
4. Lo pendiente queda documentado en el README del repo con la referencia a sus historias (HU-xx), para que el próximo equipo sepa exactamente dónde retomar.

```mermaid
flowchart LR
    C0["Capa 0<br/>Fundaciones"] --> C1["Capa 1<br/>Núcleo seguro"]
    C1 --> C2["Capa 2<br/>Respuestas visuales"]
    C2 --> C3["Capa 3<br/>Puente y cuentas"]
    C3 --> C4["Capa 4<br/>Acompañamiento por etapa"]
    C4 --> C5["Capa 5<br/>Backoffice de contenido"]
    C5 --> C6["Capa 6<br/>Calidad, brechas y extras"]
    style C1 stroke-width:3px
```

**La capa 1 es el mínimo irrenunciable**: un asistente que responde con fuentes y deriva bien los casos graves. Sin ella no hay producto; con ella ya hay uno útil y seguro.

---

## Capa 0 — Fundaciones

| Qué | Historias / req. | Equipo |
| --- | --- | --- |
| Repositorios, README y entorno de desarrollo | RNF-20 | Desarrollo |
| Esquema de base de datos: tablas relacionales + tabla vectorial con pgvector (ver `02_contrato_nlp_taxonomia_metadatos.md`) | COR-06, COR-11 | Desarrollo + NLP |
| Pipeline de ingesta por script (sin interfaz) | COR-01 a COR-09 | NLP |
| Capa de abstracción del proveedor de modelos | RNF-17 | Desarrollo |
| Set de evaluación en CSV (`golden_set.csv`) | HU-49 | Levantamiento + NLP |

**Funciona solo cuando:** se puede cargar el corpus con un script y consultar la base vectorial desde código.

## Capa 1 — Núcleo seguro (mínimo funcional)

| Qué | Historias / req. |
| --- | --- |
| Chat web en modo abierto, sin cuenta | HU-01, HU-16, HU-20 |
| Respuesta solo con fragmentos recuperados y citas visibles | HU-02, RNF-08 |
| Declarar falta de evidencia bajo el umbral | HU-03 |
| Clasificador de riesgo antes de la recuperación | HU-08, HU-09, RNF-09 |
| Botón de ayuda siempre visible y aviso de límites | HU-10, HU-11 |
| Canales de derivación **desde un archivo de configuración** (aún sin backoffice) | COR-10 |
| Script de evaluación con el set de preguntas (sin interfaz) | HU-49, RNF-09 |
| Seguridad base: HTTPS, límite de consultas, protección contra *prompt injection* | RNF-10, RNF-13, RNF-14 |

**Funciona solo cuando:** cualquier persona puede preguntar, recibe respuestas citadas, y el script de evaluación muestra **0 casos rojo mal clasificados**.

## Capa 2 — Respuestas visuales y accesibles

| Qué | Historias |
| --- | --- |
| Tarjetas de pasos, glosario y lenguaje simple | HU-32, HU-33 |
| Contexto de conversación y temas sugeridos | HU-05, HU-06 |
| Aviso de vigencia normativa | HU-04 |
| Ruta "Quiero ser familia de acogida" | HU-17 |
| Calificar respuesta (se guarda aunque aún no haya cola de revisión) | HU-07 |
| Diseño mobile-first, accesibilidad y conexión lenta | RNF-04 a RNF-07 |

**Funciona solo cuando:** el modo abierto está completo y se ve bien en un celular de 360 px.

## Capa 3 — Puente a la dupla y cuentas

Orden interno sugerido: primero el Puente sin cuenta (no depende de nada), luego cuentas.

| Qué | Historias |
| --- | --- |
| Puente a la dupla en modo abierto (copiar resumen) | HU-12, HU-15 |
| Registro de duplas y enlaces de invitación (**las duplas se pueden cargar por script** si no alcanza la interfaz del curador) | HU-42 a HU-45 |
| Activación con enlace de la dupla, consentimiento, sesión | HU-21 a HU-23 |
| Contacto de la dupla y envío del resumen | HU-13, HU-14 |
| Historial, descarga y borrado de datos | HU-24, HU-25 |
| Roles y segundo factor para backoffice | HU-46, RNF-11, RNF-12 |
| Requerimientos de privacidad | PRI-01 a PRI-12 |

**Funciona solo cuando:** una familia con el enlace de su dupla entra, ve a su dupla y le puede mandar un resumen.

**Si falta tiempo, esta es la capa 3 mínima:**

| Indispensable | Puede esperar |
| --- | --- |
| Puente a la dupla sin cuenta (copiar resumen) | — |
| Duplas cargadas **por script** directo en la base de datos | Pantalla del curador para registrar duplas (pasa a la capa 5) |
| Usuario de la dupla con segundo factor y **una sola pantalla**: "Mis invitaciones" (crear enlace, ver estado) | Revocar enlaces y desvincular familias desde la interfaz (HU-44 parcial, HU-45) |
| Contacto de la dupla cargado por script junto con su registro | Que la dupla edite su contacto desde la interfaz (HU-43) |
| Activación con enlace, consentimiento y sesión (HU-21 a HU-23) | — |
| Contacto de la dupla visible y envío del resumen (HU-13, HU-14) | — |
| Borrar cuenta y datos (HU-25, es un derecho del titular) | Historial de conversaciones (HU-24) y descarga de datos (HU-25 parcial) |
| PRI-01 a PRI-12 | — |

Lo que quede en la columna derecha se documenta como pendiente en el README.

## Capa 4 — Acompañamiento por etapa

| Qué | Historias |
| --- | --- |
| Perfil de etapa opcional | HU-27 |
| Respuestas ajustadas por tramo de edad | HU-28 |
| Línea de tiempo y sugerencias por etapa | HU-29, HU-30 |
| Post-egreso y desvinculación conservando la cuenta | HU-26, HU-31 |
| Buscador de programas por región | HU-18 |

## Capa 5 — Backoffice de contenido

Hasta esta capa, el corpus y los canales se gestionan por scripts y archivos de configuración. Esta capa le da autonomía al Observatorio.

| Qué | Historias |
| --- | --- |
| Carga, categorización, vigencia, retiro de documentos | HU-36 a HU-38 |
| Gestión de canales de derivación | HU-39 |
| Cola de revisión de respuestas no útiles | HU-40 |
| Auditoría y parámetros | HU-47, HU-48 |

## Capa 6 — Calidad, brechas y extras

| Qué | Historias |
| --- | --- |
| Panel de brechas y exportación | HU-51 a HU-53 |
| Interfaz de evaluación y panel técnico | HU-49 (UI), HU-50 |
| Voz: escuchar y dictar | HU-34 |
| Infografías y testimonios | HU-35, HU-41, HU-19 |
| Canales de mi zona y ayuda de salud cercana: listado de urgencias del Minsal y límites simplificados de comunas y regiones descargados al navegador; cálculo de zona y distancias en el cliente; selector de región o comuna como alternativa | HU-10 (zona), HU-54, PRI-13 |

**Nota sobre la ubicación (PRI-13):** las coordenadas **nunca salen del celular**. El navegador descarga un JSON liviano (urgencias con lat/long y polígonos simplificados de comunas, por ejemplo con `mapshaper`), y calcula en JavaScript la comuna (punto en polígono) y la distancia (fórmula de Haversine). Al servidor solo se le pide la lista de canales completa, que se filtra en el cliente. Usar `enableHighAccuracy: false` en la Geolocation API. No usar geolocalización por IP: suele ser imprecisa en redes móviles. Para "Cómo llegar", usar un enlace de mapa con **solo el destino** (por ejemplo `https://www.google.com/maps/dir/?api=1&destination=...`). Verificar en la pestaña Red del navegador que ninguna solicitud lleve coordenadas.

---

## Cómo se reparte entre equipos

```mermaid
flowchart TB
    subgraph NLP["Equipo NLP / vectorización"]
        N1["Corpus y metadatos"] --> N2["Ingesta y embeddings"] --> N3["Recuperación con filtros"]
    end
    subgraph UX["Equipo IU/UX"]
        U1["Chat + citas + ayuda"] --> U2["Tarjetas y ruta postular"] --> U3["Cuentas, Puente, etapa"] --> U4["Backoffice"]
    end
    subgraph DEV["Equipo desarrollo"]
        D1["Orquestador + semáforo"] --> D2["Generación con citas"] --> D3["Cuentas, roles, privacidad"] --> D4["Backoffice y panel"]
    end
    N3 --> D2
    U1 -.-> D1
```

## Si se acaba el tiempo: qué queda funcionando

| Si se alcanza hasta… | El sistema hace… | Queda pendiente (documentar en README) |
| --- | --- | --- |
| Capa 1 | Asistente abierto, con fuentes y derivación segura | Todo lo visual, cuentas, etapa, backoffice |
| Capa 2 | Lo anterior, bien presentado y accesible | Cuentas, Puente con dupla, etapa, backoffice |
| Capa 3 | Familias con cuenta, contacto de dupla y Puente | Etapa y backoffice (contenido por scripts) |
| Capa 4 | Experiencia completa para familias | Autonomía del Observatorio (contenido por scripts) |
| Capa 5 | Observatorio autónomo | Panel de brechas, voz, infografías |
| Capa 6 | Todo el alcance | — |
