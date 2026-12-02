import sqlite3

import config

SCHEMA = """
CREATE TABLE IF NOT EXISTS documentos (
    doc_id TEXT PRIMARY KEY, titulo TEXT NOT NULL, autores TEXT, anio INTEGER, pais TEXT,
    tipo_fuente TEXT, categoria_id TEXT NOT NULL, prioridad INTEGER NOT NULL DEFAULT 3,
    vigencia TEXT NOT NULL DEFAULT 'vigente', nota_vigencia TEXT, url TEXT, licencia TEXT,
    archivo TEXT, hash TEXT, version INTEGER DEFAULT 1, activo INTEGER NOT NULL DEFAULT 1,
    fecha_ingesta TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS fragmentos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    doc_id TEXT NOT NULL REFERENCES documentos(doc_id) ON DELETE CASCADE,
    posicion INTEGER NOT NULL, seccion TEXT, pagina INTEGER,
    texto TEXT NOT NULL, page_content TEXT NOT NULL, embedding BLOB NOT NULL
);
CREATE INDEX IF NOT EXISTS ix_frag_doc ON fragmentos(doc_id);
CREATE TABLE IF NOT EXISTS feedback (
    id INTEGER PRIMARY KEY AUTOINCREMENT, ts TEXT DEFAULT CURRENT_TIMESTAMP,
    util INTEGER NOT NULL, motivo TEXT, categoria TEXT
);
CREATE TABLE IF NOT EXISTS brechas (
    id INTEGER PRIMARY KEY AUTOINCREMENT, ts TEXT DEFAULT CURRENT_TIMESTAMP,
    categoria TEXT, motivo TEXT
);
"""


def conectar() -> sqlite3.Connection:
    con = sqlite3.connect(config.DB_PATH)
    con.row_factory = sqlite3.Row
    con.execute("PRAGMA foreign_keys = ON")
    con.executescript(SCHEMA)
    migrar_categorias(con)
    return con


def migrar_categorias(con: sqlite3.Connection):
    tablas = ("feedback", "brechas")

    def falta_categoria(tabla):
        return all(columna["name"] != "categoria" for columna in con.execute(f"PRAGMA table_info({tabla})"))

    if any(falta_categoria(tabla) for tabla in tablas):
        with con:
            con.execute("BEGIN IMMEDIATE")
            for tabla in tablas:
                if falta_categoria(tabla):
                    con.execute(f"ALTER TABLE {tabla} ADD COLUMN categoria TEXT")
