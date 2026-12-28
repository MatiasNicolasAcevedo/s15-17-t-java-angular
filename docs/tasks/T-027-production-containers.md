# T-027 · Contenedores de producción y guía de deploy

- Estado: En revisión (PR 16) · Depende de: T-026, T-031

## Por qué
El `Dockerfile` de producción usa una imagen `openjdk` retirada y corre como administrador.

## Incluye
- Un solo `Dockerfile` por parte, para local y producción: capas, usuario sin privilegios, chequeo de salud y versiones fijas.
- Compose que levanta todo con un comando y datos de demo.
- `docs/DEPLOY.md`: variables, orden y vuelta atrás. Quitar `compose.yaml` viejo y la configuración de hosting sin uso.
- Workflow de CI con `verify.sh`, solo manual (`workflow_dispatch`), por si vuelve a haber minutos.

## Criterios
- [x] Desde un clon limpio, un comando levanta la app y el recorrido funciona
- [x] Los contenedores no corren como root

## Notas y resultado

- nginx sirve la app y le pasa `/v1/api` al back. El navegador ve un solo origen: la imagen del front no depende del dominio y la política de contenido (CSP) puede ser cerrada.
- `docker-compose.prod.yml` publica solo la app, en `127.0.0.1`, y no arranca si falta un secreto.
- `pictureUrl` fallaba con una `VITE_API_URL` relativa (`TypeError: Invalid URL`); tiene su prueba.
- Comprobado en contenedores: `id` da 10001 (back) y 101 (front); e2e 8 de 8 contra compose; consola sin avisos de CSP; pedido desde otro origen, 403; primera cuenta de administración, copia, restauración, back recreado solo y vuelta a la etiqueta anterior.
- En la nube, `docker build` necesita el certificado del proxy: las imágenes se construyeron en una copia que solo agrega ese certificado, el mirror de Maven y el proxy a la etapa `build`.
- Con Caddy y HTTPS delante, registro e ingreso funcionan. Si el back vuelve con otra IP, nginx lo encuentra sin reiniciarse: sin 502.
- Sin probar: un hosting concreto, un certificado público y el workflow `Verify`, que nunca corrió.
