# T-001 · Configuración sensible fuera del código

- Estado: Lista · Depende de: T-002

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
- [ ] Un token firmado con el secreto viejo da 401 (o el rechazo vigente hasta T-003)
- [ ] Sin `JWT_SECRET` el arranque falla con un mensaje claro
- [ ] Un origen no permitido no recibe cabeceras CORS
- [ ] `.example`, compose y `docs/SETUP.md` al día

## Notas y resultado

_(las completa quien implementa: PR, decisiones, salida de los tests, pendientes)_
