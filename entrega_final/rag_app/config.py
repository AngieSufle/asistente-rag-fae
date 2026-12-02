"""Configuración central. Todo lo ajustable vive aquí o en .env (RNF-16/17)."""
import json
import os
from pathlib import Path

from dotenv import load_dotenv

BASE = Path(__file__).parent
load_dotenv(BASE / ".env")

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
LLM_MODEL = os.getenv("LLM_MODEL", "gemini-3.5-flash-lite")
EMBED_MODEL = os.getenv("EMBED_MODEL", "gemini-embedding-001")
EMBED_DIM = int(os.getenv("EMBED_DIM", "768"))

DB_PATH = BASE / "data" / "rag.db"
CORPUS_DIR = BASE / "data" / "corpus"
METADATA_CSV = BASE / "data" / "metadata.csv"
GOLDEN_CSV = BASE.parent / "04_documentacion_equipos" / "golden_set.csv"

TOP_K = int(os.getenv("TOP_K", "5"))
CANDIDATOS = int(os.getenv("CANDIDATOS", "20"))
# Umbral sobre similitud coseno del mejor fragmento. Calibrar con evaluate.py.
UMBRAL_SIMILITUD = float(os.getenv("UMBRAL_SIMILITUD", "0.55"))
CHUNK_PALABRAS = int(os.getenv("CHUNK_PALABRAS", "350"))   # ~500 tokens
CHUNK_SOLAPE = int(os.getenv("CHUNK_SOLAPE", "50"))
MAX_TOKENS_SALIDA = int(os.getenv("MAX_TOKENS_SALIDA", "700"))
LIMITE_CONSULTAS_HORA = int(os.getenv("LIMITE_CONSULTAS_HORA", "60"))

CATEGORIAS = {
    "CAT-01": "Marco normativo y técnico",
    "CAT-02": "Autocuidado y bienestar del cuidador",
    "CAT-03": "Transiciones y adopción",
    "CAT-04": "Preparación previa y formación",
    "CAT-05": "Experiencia y perspectiva del NNA",
}


def cargar_canales() -> list[dict]:
    """Canales de emergencia: SIEMPRE desde configuración, nunca del corpus (COR-10)."""
    return json.loads((BASE / "canales.json").read_text(encoding="utf-8"))
