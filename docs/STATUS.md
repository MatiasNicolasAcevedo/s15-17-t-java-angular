# Estado del proyecto

_Actualizado: 2026-12-25 · plan de cierre para portfolio (T-019)_

## Próximo paso exacto

Primera tarea de [BACKLOG](BACKLOG.md) sin PR: [T-001](tasks/T-001-externalize-jwt-secret.md), configuración sensible fuera del código.

Para arrancar una sesión nueva: «Leé `AGENTS.md` y `docs/STATUS.md`, y seguí con la primera tarea del Backlog».

## Salud

| Qué | Estado | Detalle |
|---|---|---|
| `verify.sh` | ❌ | 2026-12-25: back en verde, 21 tests y 35,4 % de líneas; front compila, 3 avisos de lint y sin tests (T-013) |
| Seguridad | ❌ | secreto JWT en el código (T-001) y cualquier usuario puede cambiar o borrar datos ajenos (T-003) |
| Recorrido principal | ❌ | el front llama a producción, la reserva no se guarda, el puntaje y el historial son aleatorios |
| Punta a punta | no existe | T-017 |
| CI en GitHub | solo título de PR | sin minutos de Actions: el control es local y se pega en cada PR ([CONTRIBUTING](../CONTRIBUTING.md) §4) |
| Dependencias | ❌ | Spring Boot 3.2 sin soporte (T-020); avisos críticos de npm (T-013) |

Detalle: [auditoría de cierre](audits/2026-12-25-closeout.md).

## Decisiones del dueño (2026-12-25)

| Decisión | Dónde se aplica |
|---|---|
| Terminar el proyecto como pieza de portfolio, web y celular, con demo de recorrido completo | [recorrido](specs/demo-journey.md) y Backlog |
| Trabajo autónomo; los agentes mergean con las pruebas locales, sin CI | [CONTRIBUTING](../CONTRIBUTING.md) §4 y §5 |
| Al final, tráiler y recorrido con voz de ElevenLabs | T-030 |

## Decisiones tomadas por el agente (se pueden cambiar)

- Se conserva la marca **WoodWork**, su logo y la paleta de verdes y madera; se rediseña la interfaz.
- Reservas reales con disponibilidad por lugares; **solo el pago es simulado**, y la app lo dice.
- Dos roles, `USER` y `ADMIN`. No hay rol de dueño de espacio.
- Fuera de la app: formulario de contacto, «recuperar contraseña» y opiniones inventadas, que hoy no hacen nada real.

## Pendiente del dueño (no frena la cola)

- Licencia: MIT recomendada; hace falta el acuerdo del equipo original (T-029).
- Deploy viejo (`woodwork.onrender.com`): apagarlo, o cambiarle el secreto si sigue activo ([T-011](tasks/T-011-rotate-production-jwt-secret.md)). El secreto actual es público.
- Proteger `main` ([T-010](tasks/T-010-protect-main.md)).
- Dónde publicar la demo online (T-028): este repositorio es un fork, y en Clonair Pages no se pudo activar en el fork y se usó uno aparte.
