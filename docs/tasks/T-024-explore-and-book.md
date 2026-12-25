# T-024 · Explorar, ver un espacio y reservar

- Estado: En revisión · Depende de: T-022, T-023

- Las horas van en hora local del espacio, sin zona: `toISOString()` manda `Z` y la API la rechaza.

Pasos 2 a 5 del [recorrido](../specs/demo-journey.md). La franja de lugares por media hora es la pieza central.

## Criterios
- [x] Filtros en la dirección: recargar o compartir conserva la búsqueda
- [x] Reservar sin sesión lleva a ingresar y vuelve con la selección intacta
- [x] Si otra persona toma el lugar, la app lo explica y actualiza la franja
- [x] Dice que el pago es simulado y no pide datos de tarjeta
- [x] Estados de carga, vacío y error probados

## Notas y resultado

PR 11.

- Páginas: `/espacios` con filtros y páginas, `/espacios/:id`, `/espacios/:id/reservar` (pide sesión) y `/reservas/:code`, el pase.
- La franja se toca: la primera media hora propone una hora entera y una posterior alarga la estadía. Las listas de llegada y salida hacen lo mismo con teclado y lector de pantalla; solo ofrecen lo que el servidor aceptaría.
- La selección viaja en la dirección, así que ingresar o recargar no la pierde.
- Si el servidor rechaza la reserva (409 o 400), la app vuelve al espacio, muestra el motivo y carga la franja de nuevo.
- El pase se puede agregar al calendario (`.ics`), en la hora del espacio.
- El pase se busca en `GET /reservations/mine`: el de otra persona da «no encontrado».
- Se borraron la pantalla vieja de reserva, el formulario de tarjeta y `react-datepicker`.
- De la revisión de Aware Gaming: una contraseña de más de 72 bytes ya respondía lo mismo exista o no el email. Queda un test que lo cuida.
- «Hoy» y el límite de 90 días se cuentan en hora de Córdoba, no en la del navegador.
- De la revisión del PR 10: el menú del celular se cierra con Escape, una búsqueda inválida ofrece ver todos los espacios y volver atrás deja la lista cerca de donde estaba.
