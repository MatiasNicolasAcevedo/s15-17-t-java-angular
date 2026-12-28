# Estado del proyecto

_Actualizado: 2026-12-28 · tráiler y recorrido (T-030)_

## Próximo paso exacto

No quedan tareas en la cola: lo que falta es del dueño (abajo). Cuando haya voz, [VIDEO](VIDEO.md) dice cómo sumarla. Piezas y reglas visuales: [DESIGN](DESIGN.md).

Para arrancar una sesión nueva: «Leé `AGENTS.md` y `docs/STATUS.md`, y seguí con la primera tarea del Backlog».

## Salud

| Qué | Estado | Detalle |
|---|---|---|
| `verify.sh` | ✅ | 2026-12-28: back 80 tests, 97,4 % de líneas; front 128 tests, 98,8 %, lint y build |
| Seguridad | ✅ | secreto fuera del código (T-001) y permisos por dueño y rol ([ADR 0002](adr/0002-authorization-model.md)); el deploy viejo sigue con el secreto público (T-011) |
| Recorrido principal | ✅ | los 7 pasos del [recorrido](specs/demo-journey.md) funcionan en local |
| Punta a punta | ✅ | 2026-12-28: `e2e.sh`, 12 de 12 en Chromium (las primeras 8, también en Firefox y WebKit), a 1280 y 375 px, con axe en cada pantalla. Safari real y lector de pantalla, sin probar |
| Demo online | ✅ sin publicar | 2026-12-28: `e2e.sh --demo`, 16 de 16 en Chromium (las primeras 14, también en Firefox y WebKit). Falta el repositorio ([detalle](DEMO.md)) |
| Contenedores | ✅ | 2026-12-28: imágenes construidas y e2e 8 de 8 contra compose; `docker-compose.prod.yml`, copia, restauración y vuelta atrás, probados en local. Sin probar en un hosting |
| CI en GitHub | título de PR; `Verify`, a mano | sin minutos de Actions: el control es local y se pega en cada PR ([CONTRIBUTING](../CONTRIBUTING.md) §4) |
| Dependencias | ✅ | npm: 0 avisos (T-013); Spring Boot 4.2 y Java 21 (T-020) |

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
- Las fotos subidas se guardan en la base, no en Cloudinary: la app funciona sin cuentas ni claves de terceros (T-025).
- Dos roles, `USER` y `ADMIN`. No hay rol de dueño de espacio.
- Fuera de la app: formulario de contacto, «recuperar contraseña» y opiniones inventadas, que hoy no hacen nada real.

## Pendiente del dueño (no frena la cola)

- Licencia: MIT recomendada; hace falta el acuerdo del equipo original (T-029).
- Acceso a ElevenLabs para la voz del recorrido ([VIDEO](VIDEO.md)).
- Publicar `v1.0.0`: [notas y pasos](releases/v1.0.0.md).
- Deploy viejo (`woodwork.onrender.com`): apagarlo, o cambiarle el secreto si sigue activo ([T-011](tasks/T-011-rotate-production-jwt-secret.md)). El secreto actual es público.
- Proteger `main` ([T-010](tasks/T-010-protect-main.md)).
- Dónde publicar la demo online: un repositorio compartido con las demos de EcoPay y Aware Gaming. Falta que lo cree ([detalle](DEMO.md)).
