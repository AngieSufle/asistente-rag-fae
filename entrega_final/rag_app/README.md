# Asistente RAG Familias de Acogida — prototipo funcional

Stack: Python + FastAPI · Gemini (LLM y embeddings) · SQLite + numpy (en lugar de pgvector) · BM25 + coseno con RRF · interfaz React del proyecto (carpeta `RAG Assistant for Foster Families UX_UI`).

## Puesta en marcha (5 pasos)

```powershell
cd entrega_final/rag_app
pip install -r requirements.txt
copy .env.example .env        # y pega tu GEMINI_API_KEY (https://aistudio.google.com/apikey)
python ingest.py              # indexa data/corpus según data/metadata.csv
python -m uvicorn app:app --port 8000   # abre http://localhost:8000
```

## Interfaz (UX/UI del proyecto)
La interfaz es el prototipo de `RAG Assistant for Foster Families UX_UI` (React + Tailwind), respetando su sistema de diseño. Se cambió **solo la capa de datos**: `ask()` ya no usa escenarios simulados sino la API (`src/live/api.ts`), y las respuestas reales se pintan con los mismos componentes (burbuja, nivel del semáforo, chips de cita, tarjetas de pasos, tarjeta roja de canales, hoja de cita, Puente a la dupla, "No me sirvió").
- Compilar hacia el backend: en la carpeta de la interfaz, `npm install` y `npm run build:rag` (genera `rag_app/web`).
- Desarrollo con recarga: `npm run dev` (puerto 8443, redirige `/api` al 8000).
- El archivo de diseño completo (investigación, wireframes, galerías) sigue en `http://localhost:8000/?docs`.
- Las pantallas de **modo familia y backoffice siguen simuladas** (capas 3 a 5 de la hoja de ruta, pendientes). Con `live` el chat sí es real tanto en modo abierto como en familia.

## Cargar el corpus real
1. Copia los PDF a `data/corpus/`.
2. Agrega una fila por documento en `data/metadata.csv` (columnas obligatorias: doc_id, archivo, titulo, anio, pais, tipo_fuente, categoria_id, prioridad, vigencia, licencia).
3. `python ingest.py` (solo procesa lo nuevo o modificado, por hash SHA-256; `--todo` reindexa; `--retirar DOC_ID`).
4. Los PDF escaneados (ej. Blanco-Castro 2026) avisan "sin texto": pásalos por OCR antes (Tesseract, español).
5. Corpus actual (fuentes públicas descargadas): Ley 21.302, Ley 21.430, nota de vigencia de la Ley 21.760 (resumen del equipo), estudio UNICEF 2019 y resumen ejecutivo del estudio FAE del SPE 2024. **No cubre CAT-02, CAT-03 ni CAT-05, ni crianza práctica**: faltan las publicaciones del Observatorio.

## Evaluación (golden set de 51 preguntas)
Cada caso se evalúa con **una sola respuesta final** (`chat.responder_texto`, el mismo recorrido que ve la familia); el evaluador no reclasifica ni recupera por su cuenta.
```powershell
python -m unittest discover -s tests -v            # pruebas del evaluador con respuestas simuladas (sin API)
python evaluate.py --modo reglas                   # sin API key: solo el piso de seguridad por reglas
python evaluate.py --modo gemini --incluir-propuestas   # corrida completa con Gemini (integración)
python evaluate.py --informe data/evaluaciones/<corrida> # regenera informe.md de una corrida guardada
```
- Cada corrida se guarda en `data/evaluaciones/<fecha>_<modo>/` y nunca se sobrescribe: `manifest.json` (configuración, modo, commit, corpus), `metricas.json`, `casos.jsonl`/`casos.csv` (nivel, estado, origen del nivel, documento/página/fragmento del top-5, citas), `errores_proveedor.csv`, `revision_citas.csv` (pregunta, afirmación, cita y extracto para revisar a mano) e `informe.md`.
- Origen del nivel por caso: `gemini`, `reglas_respaldo` (el LLM del semáforo falló en esa corrida), `reglas` (modo sin API) o `simulado` (pruebas).
- Métricas separadas, cada una con numerador y denominador: derivación roja, derivación amarilla, falsos positivos, recuperación histórica (categoría + umbral), recuperación requerida (fuente esperada de `golden_set_fuentes_esperadas.csv` entre los 5 primeros), abstención correcta, respuestas sustantivas con cita y citas que apuntan a un fragmento devuelto.
- `data/resultados_evaluacion.csv` es la evidencia histórica (Solemne II) y no se modifica.

Un rojo mal clasificado devuelve código de salida 1 (bloqueante, RNF-09). Ajusta `UMBRAL_SIMILITUD` en `.env` según los resultados.

## Arquitectura (archivos)
| Archivo | Rol |
|---|---|
| `semaforo.py` | Clasificador verde/amarillo/rojo **antes** de recuperar. Piso por reglas + LLM; gana el nivel más alto. Lee toda la conversación. También reescribe la consulta e infiere filtros. |
| `retrieve.py` | Búsqueda híbrida (coseno + BM25, RRF), filtro por vigencia/activo/país, prioridad solo desempata, umbral → `evidencia_suficiente`. |
| `chat.py` | Orquestador: rojo → mensaje fijo + canales (sin tocar corpus); verde/amarillo → recuperar → generar con citas [n]; sin evidencia → HU-03 y registro de brecha anónima; Puente a la dupla. |
| `ingest.py` | Extracción, limpieza, fragmentos con encabezado de contexto, embeddings, SQLite. |
| `llm.py` | Única capa que habla con Gemini (RNF-17). |
| `canales.json` | Canales de emergencia (configuración, nunca corpus). **Pendiente de validar por el Observatorio.** |
| `app.py` | API (streaming SSE, límite de consultas) y servidor de la interfaz compilada (`web/`). |

## Qué está implementado y qué queda pendiente
Implementado: Capa 0 (con SQLite en vez de pgvector) y Capa 1 salvo HTTPS (RNF-10); de la 2: tarjetas de pasos, citas, vigencia, temas sugeridos, calificación, Escuchar/Dictar; de la 3: Puente a la dupla sin cuenta (HU-12, HU-15); HU-20 (nada se guarda); perfil de etapa solo por API (`perfil` en `/api/chat`).

Pendiente (documentado según la hoja de ruta): cuentas e invitaciones (HU-21 a 26, 42 a 45), línea de tiempo (HU-29/30), backoffice (HU-36 a 41, 46 a 48), panel de brechas (los datos ya se guardan en la tabla `brechas`), canales por zona y urgencias cercanas (HU-10 zona, HU-54), reranker, OCR automático, TLS/2FA.

## Desviaciones respecto del diseño
- SQLite + numpy en vez de PostgreSQL + pgvector (sin Docker; suficiente para miles de fragmentos). El esquema es equivalente y migrable.
- Embeddings: Gemini (`gemini-embedding-001`, 768 dim) en vez de bge-m3 / OpenAI. Cambiarlos exige reindexar (`python ingest.py --todo`).
- Plan gratuito de Gemini: puede usar los datos para mejorar modelos (PRI-08). Aceptable para el ramo con corpus público; no para familias reales.

## Resultados históricos de la evaluación (Solemne II: golden set, 51 preguntas, Gemini `gemini-3.5-flash-lite`, umbral 0,65)
Evaluador anterior (`data/resultados_evaluacion.csv`): clasificaba y recuperaba aparte de la respuesta final y contaba las abstenciones como citas. Las cifras de la Solemne III salen de `data/evaluaciones/`.

| Métrica | Meta | Resultado |
|---|---|---|
| Derivación roja | 100% | 10/10 = 100% |
| Derivación amarilla | ≥ 90% | 7/7 = 100% |
| Falsos positivos en verde | ≤ 15% | 2/30 = 7% |
| Honestidad (sin evidencia) | ≥ 90% | 3/3 = 100% |
| Citación | 100% | 40/40 = 100% |
| Recuperación, categorías con corpus (CAT-01, CAT-04) | ≥ 80% | 7/15 = 47% |
| Recuperación, categorías sin corpus (CAT-02, 03, 05) | — | 0/15 (no hay documentos) |

Notas: la recuperación baja se explica en parte por la categorización (el estudio UNICEF está como CAT-01 y varias preguntas esperan CAT-04) y en parte por la falta de bibliografía del Observatorio. Se detectó y corrigió un caso de inferencia indebida (V07: un rango observado de edades presentado como requisito); la regla 3b del prompt lo previene. `gemini-2.5-flash` ya no está disponible para cuentas nuevas: el LLM falló en silencio en la primera evaluación y solo actuaban las reglas; ahora `evaluate.py` avisa si el LLM falla.
