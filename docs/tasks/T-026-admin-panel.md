# T-026 · Panel de administración

- Estado: En revisión · Depende de: T-024

Paso 7 del [recorrido](../specs/demo-journey.md): ocupación y reservas del día, alta, edición, fotos y baja de espacios.

- Ocultar un espacio con reservas, que no se puede borrar (T-021).
- Al borrar un espacio, borrar también sus fotos subidas: hoy quedan guardadas y públicas (revisión del PR 12).

## Criterios
- [x] Una cuenta `USER` no ve el panel ni puede usar sus endpoints
- [x] Dar de baja un espacio con reservas futuras no las pierde: deja de ofrecerse y se avisa

## Notas y resultado

PR 14.

- `/admin` muestra un día: resumen, una franja por espacio con las mismas horas, y quiénes vienen, con búsqueda por persona, código o espacio. El día queda en la dirección.
- Para cualquier otra cuenta, `/admin` es una página que no existe, y la API responde 403.
- «Dar de baja» es ocultar (V6): el espacio sale de la búsqueda y no recibe reservas, su página lo dice y las reservas siguen en pie. La pantalla de edición muestra cuántas hay por venir. Se puede deshacer.
- Borrar queda para los que nunca tuvieron una reserva, y se lleva sus fotos subidas.
- Fotos: hasta 8 por espacio. `PUT /workspaces/{id}/images` recibe las que quedan, en orden; la primera es la portada.
- Las reglas del formulario viven solo en la API: lo que rechaza aparece junto a cada campo.
- El menú del encabezado pasa a botón por debajo de 1024 px, porque con «Panel» ya no entraba a 768.
- Un espacio puede cambiar de horario, días o lugares con reservas hechas: siguen en pie, el resumen las cuenta y la fila del espacio avisa si alguien quedó fuera de horario o hay más gente que lugares.
