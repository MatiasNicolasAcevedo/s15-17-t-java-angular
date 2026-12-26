# T-026 · Panel de administración

- Estado: Lista · Depende de: T-024

Paso 7 del [recorrido](../specs/demo-journey.md): ocupación y reservas del día, alta, edición, fotos y baja de espacios.

- Ocultar un espacio con reservas, que no se puede borrar (T-021).
- Al borrar un espacio, borrar también sus fotos subidas: hoy quedan guardadas y públicas (revisión del PR 12).

## Criterios
- [ ] Una cuenta `USER` no ve el panel ni puede usar sus endpoints
- [ ] Dar de baja un espacio con reservas futuras no las pierde: deja de ofrecerse y se avisa

## Notas y resultado

_(las completa quien implementa: PR, decisiones, salida de los tests, pendientes)_
