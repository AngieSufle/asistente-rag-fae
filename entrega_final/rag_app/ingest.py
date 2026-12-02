"""Ingesta: lee data/metadata.csv, procesa cada archivo de data/corpus y lo indexa.

Uso:  python ingest.py            (solo documentos nuevos o modificados, por hash SHA-256)
      python ingest.py --todo     (reindexa todo)
      python ingest.py --retirar DOC_ID   |   --restaurar DOC_ID
"""
import argparse
import csv
import hashlib
import re
import sys

import config
import db
import llm

CAMPOS_OBLIGATORIOS = ["doc_id", "archivo", "titulo", "anio", "pais", "tipo_fuente",
                       "categoria_id", "prioridad", "vigencia", "licencia"]


def limpiar(texto: str) -> str:
    texto = texto.replace("\r", "")
    texto = re.sub(r"(\w)-\n(\w)", r"\1\2", texto)            # une palabras cortadas por guion
    texto = re.sub(r"[ \t]+", " ", texto)
    texto = re.sub(r"\n\s*\d{1,3}\s*\n", "\n", texto)          # números de página sueltos
    texto = re.sub(r"\n{3,}", "\n\n", texto)
    return texto.strip()


def quitar_repetidas(paginas):
    """Elimina encabezados/pies repetidos (p. ej. 'CVE ... Diario Oficial', 'página 3 de 71'):
    líneas cuyo texto, ignorando dígitos, aparece en >= 40% de las páginas."""
    if len(paginas) < 4:
        return paginas
    norm = lambda l: re.sub(r"\d+", "#", l.strip().lower())
    cuenta = {}
    for _, t in paginas:
        for l in {norm(x) for x in t.split("\n") if x.strip()}:
            cuenta[l] = cuenta.get(l, 0) + 1
    umbral = max(3, 0.4 * len(paginas))
    return [(p, "\n".join(x for x in t.split("\n") if cuenta.get(norm(x), 0) < umbral or not x.strip()))
            for p, t in paginas]


def leer_paginas(ruta) -> list[tuple[int | None, str]]:
    if ruta.suffix.lower() == ".pdf":
        import pymupdf
        paginas = []
        with pymupdf.open(ruta) as pdf:
            for i, p in enumerate(pdf, 1):
                t = p.get_text()
                if len(t.strip()) < 20:
                    print(f"  [aviso] pág. {i} sin texto (¿escaneada? requiere OCR con Tesseract)")
                    continue
                paginas.append((i, t))
        return quitar_repetidas(paginas)
    return [(None, ruta.read_text(encoding="utf-8"))]


def fragmentar(paginas) -> list[dict]:
    """Une párrafos hasta ~CHUNK_PALABRAS palabras, con solape, respetando límites de párrafo."""
    parrafos = []  # (pagina, seccion, texto)
    seccion = ""
    for pag, txt in paginas:
        for p in re.split(r"\n\s*\n", limpiar(txt)):
            p = p.strip()
            if not p:
                continue
            m = re.match(r"^#{1,4}\s+(.*)", p)
            if m and "\n" not in p:
                seccion = m.group(1).strip()
                continue
            if len(p.split()) > config.CHUNK_PALABRAS:  # bloque enorme: cortar por oraciones
                acum = []
                for s in re.split(r"(?<=[.!?;:])\s+", p):
                    acum.append(s)
                    if len(" ".join(acum).split()) >= config.CHUNK_PALABRAS * 0.6:
                        parrafos.append((pag, seccion, " ".join(acum)))
                        acum = []
                if acum:
                    parrafos.append((pag, seccion, " ".join(acum)))
            else:
                parrafos.append((pag, seccion, p))

    chunks, actual, palabras = [], [], 0
    for pag, sec, p in parrafos:
        n = len(p.split())
        if actual and palabras + n > config.CHUNK_PALABRAS:
            chunks.append(actual)
            # solape: arrastra el final del chunk previo
            cola = " ".join(" ".join(x[2] for x in actual).split()[-config.CHUNK_SOLAPE:])
            actual, palabras = [(actual[-1][0], actual[-1][1], cola)], len(cola.split())
        actual.append((pag, sec, p))
        palabras += n
    if actual:
        chunks.append(actual)
    return [{"pagina": c[0][0] if c[0][0] else None,
             "seccion": next((x[1] for x in c if x[1]), ""),
             "texto": "\n\n".join(x[2] for x in c)} for c in chunks]


def encabezado(doc, f) -> str:
    return (f"[Fuente]: {doc['titulo']} — {doc['autores']} ({doc['anio']}), {doc['pais']}\n"
            f"[Categoría]: {doc['categoria_id']} {config.CATEGORIAS.get(doc['categoria_id'], '')}\n"
            f"[Sección]: {f['seccion'] or '—'}\n[Contenido]:\n{f['texto']}")


def sha256(ruta) -> str:
    return hashlib.sha256(ruta.read_bytes()).hexdigest()


def ingestar(forzar=False):
    if not config.METADATA_CSV.exists():
        sys.exit(f"Falta {config.METADATA_CSV}")
    con = db.conectar()
    with open(config.METADATA_CSV, encoding="utf-8-sig", newline="") as fh:
        filas = list(csv.DictReader(fh))
    for doc in filas:
        faltan = [c for c in CAMPOS_OBLIGATORIOS if not (doc.get(c) or "").strip()]
        if faltan:
            print(f"[SALTADO] {doc.get('doc_id')}: faltan metadatos obligatorios {faltan} (COR-06)")
            continue
        if doc["categoria_id"] not in config.CATEGORIAS:
            print(f"[SALTADO] {doc['doc_id']}: categoría inválida {doc['categoria_id']}")
            continue
        ruta = config.CORPUS_DIR / doc["archivo"]
        if not ruta.exists():
            print(f"[SALTADO] {doc['doc_id']}: no existe {ruta.name}")
            continue
        h = sha256(ruta)
        previo = con.execute("SELECT hash FROM documentos WHERE doc_id=?", (doc["doc_id"],)).fetchone()
        if previo and previo["hash"] == h and not forzar:
            # solo metadatos pueden haber cambiado: se actualizan sin re-vectorizar (HU-37)
            con.execute("UPDATE documentos SET categoria_id=?, prioridad=?, vigencia=?, nota_vigencia=? WHERE doc_id=?",
                        (doc["categoria_id"], int(doc["prioridad"]), doc["vigencia"], doc.get("nota_vigencia"), doc["doc_id"]))
            con.commit()
            print(f"[SIN CAMBIOS] {doc['doc_id']}")
            continue

        print(f"[INGESTA] {doc['doc_id']} ← {ruta.name}")
        frags = fragmentar(leer_paginas(ruta))
        if not frags:
            print("  sin texto extraíble, se omite")
            continue
        contenidos = [encabezado(doc, f) for f in frags]
        vectores = llm.embed(contenidos, "RETRIEVAL_DOCUMENT")

        with con:  # una sola transacción: sin versiones mezcladas
            con.execute("DELETE FROM fragmentos WHERE doc_id=?", (doc["doc_id"],))
            con.execute("""INSERT INTO documentos (doc_id,titulo,autores,anio,pais,tipo_fuente,categoria_id,prioridad,
                           vigencia,nota_vigencia,url,licencia,archivo,hash,activo)
                           VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)
                           ON CONFLICT(doc_id) DO UPDATE SET titulo=excluded.titulo, autores=excluded.autores,
                           anio=excluded.anio, pais=excluded.pais, tipo_fuente=excluded.tipo_fuente,
                           categoria_id=excluded.categoria_id, prioridad=excluded.prioridad, vigencia=excluded.vigencia,
                           nota_vigencia=excluded.nota_vigencia, url=excluded.url, licencia=excluded.licencia,
                           archivo=excluded.archivo, hash=excluded.hash, version=version+1, activo=1""",
                        (doc["doc_id"], doc["titulo"], doc.get("autores"), int(doc["anio"]), doc["pais"],
                         doc["tipo_fuente"], doc["categoria_id"], int(doc["prioridad"]), doc["vigencia"],
                         doc.get("nota_vigencia"), doc.get("url"), doc["licencia"], doc["archivo"], h))
            con.executemany(
                "INSERT INTO fragmentos (doc_id,posicion,seccion,pagina,texto,page_content,embedding) VALUES (?,?,?,?,?,?,?)",
                [(doc["doc_id"], i, f["seccion"], f["pagina"], f["texto"], c, v.tobytes())
                 for i, (f, c, v) in enumerate(zip(frags, contenidos, vectores))])
        print(f"  {len(frags)} fragmentos indexados")
    n = con.execute("SELECT COUNT(*) FROM fragmentos f JOIN documentos d USING(doc_id) WHERE d.activo=1").fetchone()[0]
    print(f"\nListo. Fragmentos activos en la base: {n}")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--todo", action="store_true")
    ap.add_argument("--retirar")
    ap.add_argument("--restaurar")
    a = ap.parse_args()
    if a.retirar or a.restaurar:
        con = db.conectar()
        con.execute("UPDATE documentos SET activo=? WHERE doc_id=?", (0 if a.retirar else 1, a.retirar or a.restaurar))
        con.commit()
        print("OK")
    else:
        ingestar(a.todo)
