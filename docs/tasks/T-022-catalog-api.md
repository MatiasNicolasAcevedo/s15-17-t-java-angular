# T-022 · API de espacios con búsqueda y datos de demo

- Estado: Lista · Depende de: T-021

## Por qué
El catálogo exige sesión, no se puede filtrar y no hay datos para mostrar.

## Incluye
- `GET /workspaces` público y paginado: ciudad, texto, servicios, precio máximo, y día con personas (solo espacios que abren ese día y tienen lugar).
- `GET /workspaces/{id}` público, con servicios. Escritura solo `ADMIN`, con validación.
- Ciudad como dato propio; servicios con nombre e ícono conocidos por el front.
- Perfil `demo` que carga los datos del [recorrido](../specs/demo-journey.md), sin duplicar al repetirlo y con fechas relativas.
- Las imágenes de demo se sirven sin Cloudinary, con autoría y licencia registradas.

## Criterios
- [ ] Un test por filtro y uno que los combina
- [ ] Cargar la demo dos veces deja los mismos datos
- [ ] Sin el perfil `demo` no se crea ninguna cuenta

## Notas y resultado

_(las completa quien implementa: PR, decisiones, salida de los tests, pendientes)_
