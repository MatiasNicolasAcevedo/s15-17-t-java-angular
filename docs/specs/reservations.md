# Spec · Reservas y disponibilidad

- Fecha: 2026-12-25 · Tareas: T-021 (API) y T-024 (app)

## Datos

`Reservation`: `id`, `code` (6 caracteres, para el pase), `workspace`, `user`, `startTime` y `endTime` (hora local del espacio), `numberOfPeople`, `hourlyPrice` y `total` copiados al reservar (`BigDecimal`), `status` (`CONFIRMED` o `CANCELLED`), `createdAt`.

## Endpoints (`/v1/api`)

| Endpoint | Quién | Respuesta |
|---|---|---|
| `GET /workspaces/{id}/availability?date=` | público | 200 con un tramo cada 30 minutos: `start`, `end`, `freeSeats`. Lista vacía si ese día no abre; `freeSeats` es 0 si el tramo ya pasó o está a más de 90 días. Sin datos de quién reservó |
| `POST /reservations` `{workspaceId, startTime, endTime, numberOfPeople}` | con sesión | 201 con la reserva; el usuario sale del token |
| `GET /reservations/mine` | con sesión | 200, con el espacio resumido y `cancellable` |
| `DELETE /reservations/{id}` | quien reservó | 204; pasa a `CANCELLED` |
| `GET /admin/reservations?date=` | `ADMIN` | 200, reservas del día |

## Reglas

1. `numberOfPeople` es un entero de 1 o más.
2. Horarios en punto o y media, el mismo día, entre 1 hora y el horario completo del espacio.
3. Dentro de los días y horas de apertura; no en el pasado; hasta 90 días adelante. «Ahora» se calcula en `America/Argentina/Cordoba` con un `Clock` inyectado.
4. Lugares: en **cada tramo** de 30 minutos, personas ya reservadas + nuevas ≤ capacidad. No alcanza con sumar todas las reservas que se cruzan: dos que no coinciden entre sí no ocupan lugar a la vez.
5. Total = horas × personas × precio por hora, con medias horas. Hoy el back ignora las personas y trunca las medias horas.
6. Comprobar y guardar van en una transacción que primero bloquea la fila del espacio, para que dos pedidos simultáneos no superen la capacidad.
7. Cancela solo quien reservó, tampoco `ADMIN`, y antes de que empiece. Al cancelar, los lugares se liberan. Repetir la cancelación da 204 siempre, aunque ya haya pasado la hora.
8. Un espacio oculto no aparece en la búsqueda ni recibe reservas (409), y las que ya tenía siguen en pie. Uno que tuvo reservas no se borra: se oculta.
9. Un cambio de precio posterior no modifica reservas hechas.

## Errores (`application/problem+json`)

| Caso | Código |
|---|---|
| Personas menor que 1; horario inválido, fuera de apertura, pasado o más de 90 días | 400 |
| Sin sesión | 401 |
| Cancelar una reserva ajena | 403 |
| Espacio o reserva inexistente | 404 |
| Sin lugares; cancelar una reserva vigente que ya empezó | 409 |

## Criterios

- [x] Cada regla y cada fila de errores tiene su test.
- [x] Dos pedidos simultáneos por HTTP por el último lugar: un 201 y un 409.
- [ ] La franja horaria de la app coincide con lo que después acepta el servidor.
