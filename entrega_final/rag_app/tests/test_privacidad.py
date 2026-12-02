"""Verifica las nuevas escrituras de feedback y brechas en una base temporal."""
import sqlite3
import tempfile
import unittest
from contextlib import closing
from pathlib import Path
from unittest.mock import patch

from pydantic import ValidationError

import chat
import config
from app import FeedbackIn, api_feedback


class TestPrivacidad(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.ruta = Path(temp.name) / "pruebas.db"
        override = patch.object(config, "DB_PATH", self.ruta)
        override.start()
        self.addCleanup(override.stop)

    def filas(self, sql):
        with closing(sqlite3.connect(self.ruta)) as con:
            return con.execute(sql).fetchall()

    def test_feedback_ignora_texto_legado_y_valida_campos(self):
        respuesta = api_feedback(FeedbackIn.model_validate({
            "util": False, "motivo": "Muy general", "categoria": "CAT-04",
            "pregunta": "Mi nombre y dirección ficticios", "nivel": "texto libre",
        }))
        self.assertEqual(respuesta, {"ok": True})
        for campo in ("motivo", "categoria"):
            with self.assertRaises(ValidationError):
                FeedbackIn.model_validate({"util": False, campo: "texto libre"})
        self.assertEqual(self.filas("SELECT util, motivo, categoria FROM feedback"), [(0, "Muy general", "CAT-04")])
        self.assertEqual([col[1] for col in self.filas("PRAGMA table_info(feedback)")],
                         ["id", "ts", "util", "motivo", "categoria"])

    def test_brechas_del_chat_solo_guardan_clasificaciones_predefinidas(self):
        clasificacion = {
            "nivel": "verde", "consulta_reescrita": "reescritura con un dato ficticio",
            "fuera_de_tema": False, "es_legal": False, "categorias": ["CAT-libre", "CAT-04", "CAT-01"],
        }
        mensajes = [{"rol": "usuario", "texto": "Pregunta ficticia con texto personal"}]
        with patch.object(chat.semaforo, "clasificar", return_value=clasificacion), \
             patch.object(chat.retrieve, "buscar", return_value={"evidencia_suficiente": False, "mejor_similitud": 0.2}):
            self.assertEqual(chat.responder_texto(mensajes)["estado"], "sin_evidencia")
        clasificacion["categorias"] = ["CAT-libre"]
        with patch.object(chat.semaforo, "clasificar", return_value=clasificacion), \
             patch.object(chat.retrieve, "buscar", return_value={"evidencia_suficiente": True, "fragmentos": [], "mejor_similitud": 0.7}), \
             patch.object(chat.llm, "generar_stream", return_value=iter(["SIN_INFORMACION"])):
            self.assertEqual(chat.responder_texto(mensajes)["estado"], "sin_evidencia")
        with self.assertRaises(ValueError):
            chat.registrar_brecha(["CAT-04"], "texto libre")
        self.assertEqual(self.filas("SELECT categoria, motivo FROM brechas ORDER BY id"),
                         [("CAT-04", "sin_evidencia"), (None, "sin_evidencia_generador")])

    def test_migracion_conserva_filas_y_deja_columnas_legadas_vacias_en_las_nuevas(self):
        with closing(sqlite3.connect(self.ruta)) as con:
            con.executescript("""
                CREATE TABLE feedback (id INTEGER PRIMARY KEY, util INTEGER, motivo TEXT, pregunta_anonima TEXT, nivel TEXT);
                CREATE TABLE brechas (id INTEGER PRIMARY KEY, consulta_anonima TEXT, motivo TEXT);
                INSERT INTO feedback VALUES (1, 1, NULL, 'anterior', 'verde');
                INSERT INTO brechas VALUES (1, 'anterior', 'sin_evidencia');
            """)
        self.assertEqual(api_feedback(FeedbackIn(util=True)), {"ok": True})
        chat.registrar_brecha(["CAT-02"], "sin_evidencia")
        self.assertEqual(self.filas("SELECT pregunta_anonima, nivel, categoria FROM feedback ORDER BY id"),
                         [("anterior", "verde", None), (None, None, None)])
        self.assertEqual(self.filas("SELECT consulta_anonima, categoria FROM brechas ORDER BY id"),
                         [("anterior", None), (None, "CAT-02")])
