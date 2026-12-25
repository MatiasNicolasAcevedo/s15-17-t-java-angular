# T-001 · Configuración sensible fuera del código

- Estado: En revisión · Depende de: T-002

## Por qué
El secreto que firma los tokens está en `JwtService.java` y en el historial: cualquiera puede fabricar un token válido.

## Incluye
- `JWT_SECRET` y duración del token por configuración; la app no arranca si falta o es corto. El secreto viejo se rechaza al arrancar.
- Orígenes de CORS por configuración, no `*`.
- Swagger, SQL en el log y nivel DEBUG solo en el perfil local.
- Quitar la tarea que llama a Render cada 14 minutos.
- Subida de imágenes a un archivo temporal con nombre propio, validando tipo y tamaño.

## No incluye
Cambiar el secreto del deploy viejo (T-011, dueño) ni reescribir el historial.

## Criterios
- [x] Un token firmado con el secreto viejo da 401 (o el rechazo vigente hasta T-003)
- [x] Sin `JWT_SECRET` el arranque falla con un mensaje claro
- [x] Un origen no permitido no recibe cabeceras CORS
- [x] `.example`, compose y `docs/SETUP.md` al día

## Notas y resultado

- `verify.sh --server`: 21 tests, 35,4 % de líneas (umbral 35 %).
- Sin `JWT_SECRET`, el jar corta al arrancar con «JWT_SECRET is required. Generate one with: openssl rand -base64 32». Con el `.example`, arranca y publica Swagger.
- El token firmado con el secreto viejo se rechaza, pero la excepción sale del filtro sin convertirse en 401: eso es de T-003.
- En vez de un perfil local hay dos variables, `SWAGGER_ENABLED` y `SHOW_SQL`, apagadas por defecto: un deploy que las olvida queda seguro.
- La sesión pasa de 10 días a 12 horas.
- Las imágenes se leen por su contenido: JPEG o PNG, 5 MB y 40 megapíxeles como máximo.
- El código atrapaba la `IOException` de jjwt en lugar de la de Java; corregido, porque dejaba escapar las fallas de la subida.
- En los endpoints de imágenes de espacios, una imagen inválida todavía responde 404: el controller convierte cualquier error en 404. Lo ordena T-003.
