"""Capa de abstracción del proveedor de modelos (RNF-17). Hoy: Gemini."""
import re
import time

import numpy as np
from google import genai
from google.genai import types

import config

_client = None


def client():
    global _client
    if _client is None:
        if not config.GEMINI_API_KEY:
            raise RuntimeError("Falta GEMINI_API_KEY en rag_app/.env")
        _client = genai.Client(api_key=config.GEMINI_API_KEY)
    return _client


def _retry(fn, intentos=5):
    espera = 2
    for i in range(intentos):
        try:
            return fn()
        except RuntimeError:
            raise  # sin API key: reintentar no sirve
        except Exception as e:  # cuotas del plan gratuito (429) o errores transitorios
            if i == intentos - 1:
                raise
            msg = str(e)
            if "429" in msg or "RESOURCE" in msg:
                m = re.search(r"retry in ([\d.]+)s", msg)
                time.sleep(min(float(m.group(1)) + 3 if m else 60, 90))  # cuota por minuto del plan gratuito
            else:
                time.sleep(min(espera * (2 ** i), 30) if "503" in msg else 1)


def _normalizar(m: np.ndarray) -> np.ndarray:
    n = np.linalg.norm(m, axis=1, keepdims=True)
    n[n == 0] = 1
    return (m / n).astype("float32")


def embed(textos: list[str], tipo: str = "RETRIEVAL_DOCUMENT") -> np.ndarray:
    """tipo: RETRIEVAL_DOCUMENT para fragmentos, RETRIEVAL_QUERY para consultas."""
    out = []
    lote_n = 25 if len(textos) > 25 else 50
    for i in range(0, len(textos), lote_n):
        if i and len(textos) > 25:
            time.sleep(20)  # plan gratuito: ~100 textos/min; 25 cada 20 s deja margen
        lote = textos[i:i + lote_n]
        r = _retry(lambda: client().models.embed_content(
            model=config.EMBED_MODEL,
            contents=lote,
            config=types.EmbedContentConfig(task_type=tipo, output_dimensionality=config.EMBED_DIM),
        ))
        out.extend(e.values for e in r.embeddings)
    return _normalizar(np.array(out, dtype="float32"))


def generar(prompt: str, sistema: str | None = None, temperatura: float = 0.2,
            max_tokens: int | None = None, json_salida: bool = False) -> str:
    cfg = types.GenerateContentConfig(
        system_instruction=sistema,
        temperature=temperatura,
        max_output_tokens=max_tokens or config.MAX_TOKENS_SALIDA,
        response_mime_type="application/json" if json_salida else None,
        thinking_config=types.ThinkingConfig(thinking_level="minimal"),
    )
    r = _retry(lambda: client().models.generate_content(model=config.LLM_MODEL, contents=prompt, config=cfg))
    return (r.text or "").strip()


def generar_stream(prompt: str, sistema: str | None = None, temperatura: float = 0.2):
    cfg = types.GenerateContentConfig(
        system_instruction=sistema,
        temperature=temperatura,
        max_output_tokens=config.MAX_TOKENS_SALIDA,
        thinking_config=types.ThinkingConfig(thinking_level="minimal"),
    )
    for intento in range(3):
        emitido = False
        try:
            for chunk in client().models.generate_content_stream(model=config.LLM_MODEL, contents=prompt, config=cfg):
                if chunk.text:
                    emitido = True
                    yield chunk.text
            return
        except RuntimeError:
            raise
        except Exception as e:
            if emitido or intento == 2:   # no se puede reintentar a medio camino
                raise
            time.sleep(20 if ("429" in str(e) or "RESOURCE" in str(e)) else 2)
