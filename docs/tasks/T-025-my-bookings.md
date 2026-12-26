# T-025 · Mis reservas y perfil

- Estado: En revisión · Depende de: T-024

## Incluye
- Próximas, pasadas y canceladas, con el pase y la cancelación confirmada.
- Perfil: editar nombre y foto, y cambiar la contraseña. Quitar la biografía y la ciudad inventadas.

## Criterios
- [x] Cancelar libera los lugares y se ve en el espacio
- [x] Cambiar la contraseña con la actual incorrecta muestra el error en su campo

## Notas y resultado

PR 12.

- `/reservas`: la próxima como pase, y después el resto, las pasadas y las canceladas. Se cancela desde ahí o desde el pase; la pregunta aparece en el mismo lugar y el foco la sigue.
- `/perfil`: nombre, foto y contraseña. Lo que el servidor rechaza se muestra en su campo.
- **Fotos en la base.** Cloudinary pedía claves y en local fallaba siempre. Ahora se guardan en `image_entity` (V4) y las sirve `GET /v1/api/images/{id}`, público porque una etiqueta `<img>` no manda el token; el id es un UUID. El tipo sale del contenido, no del nombre. Al cambiar la foto de perfil o borrar la cuenta se borra la anterior. Las direcciones viejas de Cloudinary se siguen viendo.
- Salieron las variables `CLOUDINARY_*`, la interfaz vieja (`src/views`) y `react-toastify`.
- jsdom baja de 31.3.0 a 31.2.0: con la nueva, los tests no pueden subir archivos.
