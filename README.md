# Asistente RAG para Familias de Acogida

Prototipo para un ramo de Inteligencia Artificial. Responde dudas sobre acogimiento familiar usando documentos validados, cita sus fuentes y deriva a canales de ayuda cuando detecta una situación de riesgo.

Usa **Gemini** (Google) para generar las respuestas y los embeddings. Cada persona necesita **su propia clave** para ejecutarlo.

## Qué necesitas
- [Python](https://www.python.org/downloads/) 3.10 o superior
- [Git](https://git-scm.com/downloads)
- Una cuenta de Google

No hace falta Node: la interfaz ya viene compilada.

## 1. Descargar el proyecto
```powershell
git clone https://github.com/AngieSufle/asistente-rag-fae.git
cd asistente-rag-fae/entrega_final/rag_app
pip install -r requirements.txt
```

## 2. Conectar la API de Gemini

### Crear la clave
1. Entra a [Google AI Studio](https://aistudio.google.com/apikey) con tu cuenta de Google.
2. Pulsa **Create API key** (Crear clave de API).
3. Copia la clave. Hay un plan gratuito que alcanza para probar el proyecto.

### Guardar la clave en el proyecto
Dentro de `entrega_final/rag_app`, crea tu archivo `.env` a partir del ejemplo:

```powershell
copy .env.example .env
```

(En Mac o Linux: `cp .env.example .env`)

Abre `.env` con un editor de texto y pega la clave después del signo igual, sin comillas ni espacios:

```
GEMINI_API_KEY=pega_aqui_tu_clave
```

Deja las demás líneas como están.

> **La clave es privada.** No la compartas por chat ni la subas a GitHub. El archivo `.env` ya está en `.gitignore`. Si se filtra, bórrala en Google AI Studio y crea otra.

## 3. Indexar los documentos (solo la primera vez)
```powershell
python ingest.py
```
Este paso crea el índice de `data/corpus`. Si ya tienes una copia limpia y verificada del índice de esta entrega, instálala como `data/rag.db` y abre el asistente directamente. El índice completo tiene **16 documentos y 332 fragmentos** con `gemini-embedding-001` de 768 dimensiones.

## 4. Abrir el asistente
```powershell
python -m uvicorn app:app --port 8000
```
Abre <http://localhost:8000>. Para detenerlo, presiona `Ctrl + C`.

Para revisar la copia completa, abre <http://localhost:8000/api/estado> y comprueba `documentos: 16`, `fragmentos: 332` y `api_key: true`. Una pregunta con cita comprueba además la conexión con Gemini.

### Preguntas de ejemplo
- ¿Cuánto dura el acogimiento familiar?
- ¿Qué es el Servicio de Protección Especializada?
- ¿El niño tiene derecho a ser oído?
- ¿Cuál es la diferencia entre acogida y adopción?

## Problemas frecuentes
| Lo que ves | Qué hacer |
|---|---|
| `Falta GEMINI_API_KEY` | Revisa que el archivo se llame `.env` (no `.env.txt`), esté en `entrega_final/rag_app` y tenga la clave. |
| `API key not valid` | Copia la clave de nuevo, completa y sin espacios. |
| Error `429` o `RESOURCE_EXHAUSTED` | Llegaste al límite del plan gratuito. Espera un minuto; si persiste, es el límite diario. |
| Error `404` sobre el modelo | El modelo no está disponible para tu cuenta. Cambia `LLM_MODEL` en `.env` por uno disponible en AI Studio. |
| "El asistente no está disponible" | Falla la conexión con Gemini: revisa la clave, tu internet y el límite de uso. |
| Responde que no tiene información | Comprueba que `python ingest.py` terminó sin errores. |

Después de cambiar `.env`, detén el servidor y vuelve a abrirlo.

## Privacidad y canales de ayuda

Las nuevas brechas guardan categoría y motivo predefinidos. El feedback guarda el voto y, opcionalmente, categoría y motivo predefinidos. La interfaz abre mientras carga los canales y muestra su indisponibilidad si la solicitud falla o supera cinco segundos. «Llamar» se habilita únicamente en contactos validados con un número utilizable.

En el plan gratuito, Google puede usar lo que se envía para mejorar sus modelos. **Usa solo preguntas ficticias.** En Render, configura `GEMINI_API_KEY` en Environment y proporciona un índice limpio con las tablas `feedback` y `brechas` vacías.

## Evidencia de entrega

- **29/29 pruebas** sin Gemini. FastAPI sirve el frontend compilado de la versión candidata.
- **14/15** en recuperación por categoría con corpus en la corrida anterior. Para recuperación por fuente esperada, la única anotación confirmada es V15.
- La corrida integrada intentó **9/59** casos (51 originales y 8 propuestas previstas) y se detuvo ante HTTP 429. Los nueve casos intentados entregaron respuesta final, dos con respaldo de reglas en el semáforo. La recuperación por categoría obtuvo **7/7** en el subconjunto con corpus y las respuestas sustantivas incluyeron cita existente en **9/9**. V15 y las pruebas de abstención quedaron pendientes.
- La primera ingesta se detuvo en **244 fragmentos**. El índice completo recuperado y verificado contiene **16 documentos y 332 fragmentos** y se reutilizó para evaluar.

## Más información
Intención del proyecto: [intent.md](intent.md). Especificación y cumplimiento: [spec.md](spec.md). Método de desarrollo: [idsd.md](idsd.md).

Arquitectura, carga de documentos, evaluación y pendientes: [entrega_final/rag_app/README.md](entrega_final/rag_app/README.md).
