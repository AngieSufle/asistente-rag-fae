# IDSD: desarrollo guiado por la intención

Cómo se conecta lo que se quería con lo que se construyó y con la forma de comprobarlo.

> **Sobre este documento.** No contamos con una pauta del curso para `idsd.md`, y no encontramos una definición única de "IDSD". Aquí se entiende como un desarrollo donde la intención manda, la especificación la traduce y cada cambio se comprueba contra ambas. Si la pauta pide otra estructura, hay que ajustarlo. Además, se redactó **después** de construir el prototipo: ordena lo hecho, no prueba que se haya seguido este método desde el inicio.

## 1. Cadena de trabajo
```mermaid
flowchart LR
    I[intent.md<br/>por qué] --> S[spec.md<br/>qué y cómo]
    S --> C[Código]
    C --> E[Evidencia<br/>evaluación y pruebas]
    E -- lo que falla corrige --> S
    E -- lo que se aprende revisa --> I
```

## 2. De la intención a la evidencia
| Intención | Especificación | Implementación | Evidencia |
|---|---|---|---|
| Responder con fuente | Contexto y citas | `retrieve.py`, `chat.py` | 9/9 respuestas con cita existente en la corrida integrada parcial |
| Declarar falta de evidencia | Umbral y rechazo explícito | `chat.py` | Casos de abstención pendientes en la corrida integrada |
| Derivar lo grave | Semáforo antes de buscar | `semaforo.py` | Pruebas sin Gemini aprobadas. Casos rojos pendientes en la corrida integrada. |
| Teléfonos confiables | Solo contactos validados habilitan «Llamar» | `canales.json`, interfaz | 2 de 6 botones habilitados en la prueba del navegador |
| Minimizar datos | Solo categorías y motivos predefinidos y el voto de feedback | `app.py`, `chat.py`, `db.py` | Escrituras nuevas verificadas en bases nuevas y legadas |
| Orientar en los temas de las familias | Cinco categorías de corpus | `data/metadata.csv` | 14/15 por categoría con corpus en la corrida anterior. Solo V15 tiene fuente esperada confirmada. |
| Respetar el diseño | Interfaz del proyecto | Carpeta de la interfaz | FastAPI sirve el bundle probado ante demora y caída de canales |

## 3. Correcciones a partir de la evidencia
| Qué se observó | Qué se cambió |
|---|---|
| Después de un caso grave, todo seguía saliendo en rojo | Las reglas miran solo el último mensaje y el modelo decide si continúa el relato |
| El modelo presentó un rango de edades de un estudio como requisito | Se prohibió convertir datos descriptivos en requisitos |
| El modelo redactaba sus propias negativas | Se definió una señal fija de "sin información" |
| El modelo configurado no estaba disponible y solo actuaban las reglas | Se cambió el modelo y la evaluación ahora avisa si falla |
| La primera interfaz no era la del proyecto | Se reemplazó por el diseño del proyecto |

## 4. Desvíos entre intención y producto
| Desvío | Consecuencia |
|---|---|
| Sin las publicaciones del Observatorio | Respuestas limitadas a leyes y estudios |
| Evaluación integrada parcial por HTTP 429 | 9/59 casos con respuesta final y 7/7 por categoría con corpus en el subconjunto intentado. La recuperación por fuente esperada y la abstención quedan pendientes. |
| Cuentas y administración simuladas | La dupla y el Observatorio aún no participan en el sistema |
| Plan gratuito del proveedor | No apto para datos reales |

## 5. Regla para los próximos cambios
1. Anotar en `intent.md` si cambia el para qué.
2. Actualizar en `spec.md` el comportamiento y su criterio de aceptación.
3. Cambiar el código.
4. Ejecutar las pruebas sin Gemini (29/29 en esta entrega). Para medir calidad, reutilizar el índice completo y ejecutar `python evaluate.py --modo gemini --incluir-propuestas`.
5. No aceptar un cambio que deje un caso rojo sin derivar.
