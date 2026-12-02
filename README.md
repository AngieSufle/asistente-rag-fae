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
Este paso crea la base de datos local con los documentos de `data/corpus`. Con el plan gratuito demora varios minutos, porque el programa hace pausas para no pasar el límite de uso. No lo cierres.

## 4. Abrir el asistente
```powershell
python -m uvicorn app:app --port 8000
```
Abre <http://localhost:8000>. Para detenerlo, presiona `Ctrl + C`.

Para revisar la conexión, abre <http://localhost:8000/api/estado>: debe mostrar `"api_key": true` y una cantidad de `fragmentos` mayor que 0. Esto confirma que hay una clave escrita; si es válida se comprueba al hacer una pregunta.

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

## Aviso sobre los datos
En el plan gratuito, Google puede usar lo que se envía para mejorar sus modelos. **No escribas datos reales de niños ni de familias.** Es un prototipo académico; los canales de ayuda todavía deben ser validados por el Observatorio.

## Más información
Intención del proyecto: [intent.md](intent.md). Especificación y cumplimiento: [spec.md](spec.md). Método de desarrollo: [idsd.md](idsd.md).

Arquitectura, carga de documentos, evaluación y pendientes: [entrega_final/rag_app/README.md](entrega_final/rag_app/README.md).
