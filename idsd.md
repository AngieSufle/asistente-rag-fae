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
| Responder con fuente | Contexto obligatorio y citas | `retrieve.py`, `chat.py` | Citación 40/40 |
| No inventar | Umbral y rechazo explícito | `chat.py` | Honestidad 3/3 |
| Derivar lo grave | Semáforo antes de buscar | `semaforo.py` | Roja 10/10 |
| No alarmar de más | Reglas solo sobre el último mensaje | `semaforo.py` | Falsos positivos 2/30 |
| Teléfonos confiables | Canales fuera del corpus | `canales.json` | Falta validación del Observatorio |
| Orientar en los temas de las familias | Cinco categorías de corpus | `data/metadata.csv` | **No se logra:** tres categorías vacías |
| Respetar el diseño | Interfaz del proyecto | Carpeta de la interfaz | Recorrido manual en el navegador |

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
| Recuperación en 47%, bajo la meta de 80% | Algunas preguntas respondibles pueden quedar sin buena evidencia |
| Cuentas y administración simuladas | La dupla y el Observatorio aún no participan en el sistema |
| Plan gratuito del proveedor | No apto para datos reales |

## 5. Regla para los próximos cambios
1. Anotar en `intent.md` si cambia el para qué.
2. Actualizar en `spec.md` el comportamiento y su criterio de aceptación.
3. Cambiar el código.
4. Ejecutar `python evaluate.py --generar` y las [preguntas de prueba](PREGUNTAS_DE_PRUEBA.md).
5. No aceptar un cambio que deje un caso rojo sin derivar.
