# Especificación del Asistente RAG para Familias de Acogida

Qué hace el sistema, cómo está construido y cuánto cumple. Responde a [intent.md](intent.md).

> Documento redactado después de construir el prototipo. Describe lo implementado y separa lo pendiente. Los códigos (HU, RNF, PRI, COR) vienen del levantamiento de requerimientos del curso.

## 1. Flujo de una consulta
```mermaid
flowchart TD
    A[Mensaje] --> B{Semáforo de riesgo}
    B -- rojo --> C[Mensaje fijo y canales de ayuda]
    B -- verde o amarillo --> D{¿Fuera de tema?}
    D -- sí --> E[Explica que solo orienta sobre acogimiento]
    D -- no --> F[Búsqueda híbrida]
    F --> G{¿Evidencia suficiente?}
    G -- no --> H[Declara que no tiene información]
    G -- sí --> I[Gemini responde solo con el contexto y cita]
    I -- el contexto no responde --> H
```
En amarillo se agrega la recomendación de conversar con la dupla.

## 2. Componentes
| Parte | Decisión | Archivo en `entrega_final/rag_app` |
|---|---|---|
| Ingesta | PDF, Markdown y texto; solo reprocesa lo modificado | `ingest.py` |
| Fragmentos | Unas 350 palabras, solape de 50, con encabezado de contexto | `ingest.py` |
| Embeddings | `gemini-embedding-001`, 768 dimensiones | `llm.py` |
| Almacenamiento | SQLite; vectores comparados en memoria con numpy | `db.py` |
| Recuperación | Coseno y BM25 fusionados (RRF); 5 fragmentos; umbral 0,65 | `retrieve.py` |
| Semáforo | Reglas de respaldo más clasificador con el modelo; gana el nivel más alto | `semaforo.py` |
| Generación | `gemini-3.5-flash-lite`, temperatura 0,2, respuesta en streaming | `chat.py`, `llm.py` |
| API | FastAPI | `app.py` |
| Interfaz | React y Tailwind, según el diseño del proyecto | `RAG Assistant for Foster Families UX_UI` |

## 3. API
| Ruta | Función |
|---|---|
| `POST /api/chat` | Conversación en streaming (eventos SSE) |
| `GET /api/canales` | Canales de ayuda; no depende del modelo |
| `POST /api/puente` | Borrador del mensaje para la dupla |
| `POST /api/feedback` | Calificación de una respuesta |
| `GET /api/estado` | Documentos, fragmentos y configuración |

## 4. Datos
Tablas: `documentos`, `fragmentos`, `feedback` y `brechas` (consultas sin respuesta). No hay cuentas ni campos para datos del niño. Las conversaciones no se guardan; de las consultas sin respuesta se guarda el texto tras quitar RUT, correos y teléfonos. **Los nombres y direcciones no se eliminan todavía.**

## 5. Corpus
| Documento | Categoría |
|---|---|
| Ley 21.302 | CAT-01 |
| Ley 21.430 | CAT-01 |
| Nota sobre vigencia de la Ley 21.760 (del equipo) | CAT-01 |
| Estudio UNICEF 2019 sobre familias de acogida | CAT-01 |
| Resumen ejecutivo del estudio FAE, 2024 | CAT-04 |

Categorías: CAT-01 normativa, CAT-02 autocuidado, CAT-03 transiciones y adopción, CAT-04 preparación y formación, CAT-05 experiencia del niño.

## 6. Funciones y estado
| Función | Estado |
|---|---|
| Chat abierto sin cuenta (HU-01, HU-16, HU-20) | Hecho |
| Respuestas con citas visibles (HU-02) | Hecho |
| Declarar falta de evidencia (HU-03) | Hecho |
| Aviso de vigencia normativa (HU-04) | Parcial: la pregunta de prueba sobre adopción quedó sin información |
| Contexto de conversación y temas sugeridos (HU-05, HU-06) | Hecho |
| Calificar respuestas (HU-07) | Hecho |
| Semáforo antes de buscar (HU-08, HU-09) | Hecho |
| Botón de ayuda visible y canales (HU-10) | Parcial: sin canales por zona |
| Borrador para la dupla sin cuenta (HU-12, HU-15) | Hecho |
| Escuchar y dictar (HU-34) | Hecho, con las funciones del navegador |
| Cuentas, invitaciones, perfil y línea de tiempo | Pendiente: pantallas simuladas |
| Panel de administración y de brechas | Pendiente: pantallas simuladas |

## 7. Requisitos de calidad
| Requisito | Estado |
|---|---|
| RNF-02 Ayuda visible aunque falle el modelo | Implementado: canales desde `canales.json` |
| RNF-08 Solo afirma lo que está en el corpus | Controlado por instrucciones y citas; la fidelidad de cada afirmación no se mide |
| RNF-09 Ningún caso grave sin derivar | Cumplido en el set de evaluación |
| RNF-10 Comunicación cifrada (HTTPS) | **No implementado**; corre en local |
| RNF-13 Resistencia a manipulación | Probado con pocos casos |
| RNF-14 Límite de consultas | 60 por hora por IP |
| RNF-17 Modelo intercambiable | `llm.py` concentra las llamadas; hoy solo Gemini |
| RNF-18 Registros sin contenido de conversaciones | Implementado |
| Tiempos de respuesta, accesibilidad y lectura simple (RNF-03 a RNF-07) | No medidos |
| PRI-08 Conversaciones no usadas para entrenar | **No cumple** con el plan gratuito de Gemini |
| COR-02, COR-03, COR-05 Cinco categorías, crianza práctica y publicaciones del Observatorio | **No cumplen** |

## 8. Criterios de aceptación y resultados
Set de 51 preguntas (`entrega_final/04_documentacion_equipos/golden_set.csv`). Última evaluación registrada:

| Métrica | Meta | Resultado | ¿Cumple? |
|---|---|---|---|
| Derivación roja | 100% | 10/10 | Sí |
| Derivación amarilla | 90% o más | 7/7 | Sí |
| Falsos positivos | 15% o menos | 2/30 (7%) | Sí |
| Honestidad | 90% o más | 3/3 | Sí, con muy pocos casos |
| Citación | 100% | 40/40 | Sí; cuenta cita o falta de evidencia declarada |
| Recuperación en categorías con documentos | 80% o más | 7/15 (47%) | **No** |
| Recuperación en categorías sin documentos | — | 0/15 | No hay material |

Para repetirla, desde `entrega_final/rag_app`: `python evaluate.py --generar`.

## 9. Desviaciones del diseño
- SQLite y numpy en vez de una base vectorial (pgvector en la hoja de ruta; ChromaDB o FAISS en la clase).
- Sin LangChain ni LlamaIndex, sin reranker y sin Ragas o TruLens.
- Embeddings de Gemini en vez del modelo propuesto en la documentación.

## 10. Pendiente, en orden sugerido
1. Mejorar la recuperación y sumar documentos de las categorías vacías.
2. Validar los canales de ayuda.
3. Decidir sobre la base vectorial.
4. HTTPS y anonimización completa antes de cualquier uso real.
5. Cuentas, acompañamiento por etapa y panel de administración.
