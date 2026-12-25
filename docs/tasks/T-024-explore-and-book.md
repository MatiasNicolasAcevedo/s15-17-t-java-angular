# T-024 · Explorar, ver un espacio y reservar

- Estado: Lista · Depende de: T-022, T-023

- Las horas van en hora local del espacio, sin zona: `toISOString()` manda `Z` y la API la rechaza.

Pasos 2 a 5 del [recorrido](../specs/demo-journey.md). La franja de lugares por media hora es la pieza central.

## Criterios
- [ ] Filtros en la dirección: recargar o compartir conserva la búsqueda
- [ ] Reservar sin sesión lleva a ingresar y vuelve con la selección intacta
- [ ] Si otra persona toma el lugar, la app lo explica y actualiza la franja
- [ ] Dice que el pago es simulado y no pide datos de tarjeta
- [ ] Estados de carga, vacío y error probados

## Notas y resultado

_(las completa quien implementa: PR, decisiones, salida de los tests, pendientes)_
