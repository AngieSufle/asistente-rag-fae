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
| `POST /api/feedback` | Voto y, opcionalmente, categoría y motivo predefinidos |
| `GET /api/estado` | Documentos, fragmentos y configuración |

## 4. Datos
Tablas: `documentos`, `fragmentos`, `feedback` y `brechas`. Las nuevas brechas guardan categoría y motivo predefinidos. El feedback guarda el voto y acepta categoría y motivo predefinidos. Los campos de texto de las tablas legadas quedan vacíos en las nuevas escrituras.

## 5. Corpus
| Documento | Categoría |
|---|---|
| Ley 21.302 | CAT-01 |
| Ley 21.430 | CAT-01 |
| Nota sobre vigencia de la Ley 21.760 (del equipo) | CAT-01 |
| Estudio UNICEF 2019 sobre familias de acogida | CAT-01 |
| Resumen ejecutivo del estudio FAE, 2024 | CAT-04 |

Categorías: CAT-01 normativa, CAT-02 autocuidado, CAT-03 transiciones y adopción, CAT-04 preparación y formación, CAT-05 experiencia del niño.

El índice verificado contiene **16 documentos y 332 fragmentos** de CAT-01 y CAT-04. Incluye 11 fichas nuevas de fuentes públicas verificables. La primera ingesta del clon de integración quedó en 244 fragmentos por cuota. Para la evaluación final se reutilizó una copia del índice completo, cotejada con el corpus y la configuración de embeddings.

## 6. Funciones y estado
| Función | Estado |
|---|---|
| Chat abierto sin cuenta (HU-01, HU-16, HU-20) | Hecho |
| Respuestas con citas visibles (HU-02) | Hecho |
| Declarar falta de evidencia (HU-03) | Hecho |
| Aviso de vigencia normativa (HU-04) | Disponible frente a fuentes con vigencia diferida. V13 quedó fuera de la corrida integrada parcial. |
| Contexto de conversación y temas sugeridos (HU-05, HU-06) | Hecho |
| Calificar respuestas (HU-07) | Hecho |
| Semáforo antes de buscar (HU-08, HU-09) | Hecho |
| Botón de ayuda visible y canales (HU-10) | La interfaz abre con los canales pendientes. Ante falla o espera mayor a cinco segundos, muestra indisponibilidad. Solo los contactos validados con número utilizable habilitan «Llamar». Canales por zona pendientes. |
| Borrador para la dupla sin cuenta (HU-12, HU-15) | Hecho |
| Escuchar y dictar (HU-34) | Hecho, con las funciones del navegador |
| Cuentas, invitaciones, perfil y línea de tiempo | Pendiente: pantallas simuladas |
| Panel de administración y de brechas | Pendiente: pantallas simuladas |

## 7. Requisitos de calidad
| Requisito | Estado |
|---|---|
| RNF-02 Ayuda visible aunque falle el modelo | Implementado: canales desde `canales.json` |
| RNF-08 Solo afirma lo que está en el corpus | Controlado por instrucciones y citas; la fidelidad de cada afirmación no se mide |
| RNF-09 Ningún caso grave sin derivar | Cubierto por las pruebas del evaluador sin Gemini. Pendiente en la corrida integrada con Gemini. |
| RNF-10 Comunicación cifrada (HTTPS) | **No implementado**; corre en local |
| RNF-13 Resistencia a manipulación | Probado con pocos casos |
| RNF-14 Límite de consultas | 60 por hora por IP |
| RNF-17 Modelo intercambiable | `llm.py` concentra las llamadas; hoy solo Gemini |
| RNF-18 Registros sin contenido de conversaciones | Verificado en nuevas escrituras y al abrir bases legadas |
| Tiempos de respuesta, accesibilidad y lectura simple (RNF-03 a RNF-07) | No medidos |
| PRI-08 Conversaciones no usadas para entrenar | **No cumple** con el plan gratuito de Gemini |
| COR-02, COR-03, COR-05 Cobertura y procedencia del corpus | CAT-01 y CAT-04 incluyen fichas de crianza práctica y orientación institucional. Tres categorías y las publicaciones del Observatorio quedan pendientes. |

## 8. Criterios de aceptación y resultados
| Medida | Evidencia |
|---|---|
| Pruebas sin Gemini de la versión candidata | **29/29** |
| Categoría esperada en el top 5 con corpus, corrida anterior | **14/15 (93,3 %)**. El registro histórico anterior era 7/15. |
| Fuente esperada en el top 5 | Solo V15 tiene anotación confirmada. V15 quedó pendiente en la corrida integrada. |
| Ejecución integrada frente a HTTP 429 | **9/59** casos con respuesta final (V01–V09). Dos clasificaciones usaron respaldo por reglas. Quedaron 42 originales y 8 propuestas pendientes. |
| Categoría esperada con corpus, corrida integrada parcial | **7/7**. En categorías sin corpus, **0/2**. |
| Respuestas sustantivas con cita, corrida integrada parcial | **9/9**. En **9/9** las citas apuntaron a fragmentos devueltos. La fidelidad de cada afirmación exige revisión de respaldo. |
| Derivación y abstención en la corrida integrada | Pendientes. El corte ocurrió antes de esos casos. |

La evaluación usa una única respuesta final por caso. Desde `entrega_final/rag_app`, el comando es `python evaluate.py --modo gemini --incluir-propuestas`.

## 9. Desviaciones del diseño
- SQLite y numpy en vez de una base vectorial (pgvector en la hoja de ruta; ChromaDB o FAISS en la clase).
- Sin LangChain ni LlamaIndex, sin reranker y sin Ragas o TruLens.
- Embeddings de Gemini en vez del modelo propuesto en la documentación.

## 10. Pendiente, en orden sugerido
1. Mejorar la recuperación y sumar documentos de las categorías vacías.
2. Validar los canales de ayuda.
3. Decidir sobre la base vectorial.
4. Validar HTTPS en el servicio público y las condiciones de tratamiento de datos antes de cualquier uso real.
5. Cuentas, acompañamiento por etapa y panel de administración.
