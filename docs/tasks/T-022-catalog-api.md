# T-022 · API de espacios con búsqueda y datos de demo

- Estado: En revisión · Depende de: T-021

## Por qué
El catálogo exige sesión, no se puede filtrar y no hay datos para mostrar.

## Incluye
- `GET /workspaces` público y paginado: ciudad, texto, servicios, precio máximo, y día con personas (solo espacios que abren ese día y tienen lugar).
- `GET /workspaces/{id}` público, con servicios. Escritura solo `ADMIN`, con validación.
- Ciudad como dato propio; servicios con nombre e ícono conocidos por el front.
- Perfil `demo` que carga los datos del [recorrido](../specs/demo-journey.md), sin duplicar al repetirlo y con fechas relativas.
- Las imágenes de demo se sirven sin Cloudinary.

## Criterios
- [x] Un test por filtro y uno que los combina
- [x] Cargar la demo dos veces deja los mismos datos
- [x] Sin el perfil `demo` no se crea ninguna cuenta

## Notas y resultado

PR 9.

- Las rutas nuevas son `/workspaces`; se borraron `/workspace/*`, `/qualities/*` e `/images/upload`. La app vieja sigue andando con una traducción en `services/workspaces.ts`, que T-024 borra.
- Los servicios son una lista fija (`Amenity`): el front necesita saber su nombre y su ícono. `V3` pasa los datos de los espacios, pero no los servicios viejos: eran texto libre.
- Con día y personas, un espacio aparece solo si tiene al menos una hora seguida con lugar, que es la reserva más corta. Los lugares libres no son una columna, así que se pagina en memoria: alcanza para cientos de espacios.
- La búsqueda no distingue acentos ni mayúsculas (`unaccent`).
- Se validan todos los campos del espacio. Antes, uno sin precio o con un nombre largo respondía 500.
- De la revisión de T-021: una fecha como `-5000-01-01` responde 400 (era 500), y una hora con `Z` u otra zona se rechaza en vez de leerse como hora local.
- `create-admin.sh` se borró: el perfil `demo` ya trae la cuenta.
- Las ilustraciones de los espacios pasan a T-023, para dibujarlas con el diseño nuevo. Hasta entonces las tarjetas de la app muestran la imagen rota.
- Al cargar la demo, `vera@` y `admin@` quedan siempre con la contraseña y el rol del README, aunque ya existieran. El catálogo se carga una sola vez.
- Umbral de cobertura del back: de 80 % a 95 %.
