# T-031 · Opiniones reales

- Estado: En revisión · Depende de: T-025

## Incluye
- Una opinión por reserva terminada, de 1 a 5 con comentario opcional. API, migración y pantallas.
- Promedio y cantidad en la lista y el detalle; sin opiniones, lo dice.

## Criterios
- [x] No se puede opinar sin haber ido, dos veces ni por otra persona (tests)

## Notas y resultado

PR 13.

- La opinión vive en la fila de su reserva (V5): una por reserva sin reglas extra, y se va con la cuenta. Dos envíos a la vez hacen fila; el segundo recibe 409.
- Se opina desde el pase, cuando la reserva terminó y no fue cancelada. No se edita ni se borra.
- El público ve nombre e inicial, puntaje, comentario y día. El correo no sale de la API.
- El promedio lo calcula la base al leer cada espacio (`@Formula`), así que nunca queda viejo.
- La demo carga 14 opiniones de sus cuentas ficticias, y la pantalla lo aclara. Las dos visitas pasadas de Vera quedan sin opinar para el recorrido. En una base de demo ya cargada no aparecen: `docker compose down -v` y volver a levantar.
- De la revisión del PR 11: Tab ya no se detiene en la franja, que está oculta a lectores de pantalla.
