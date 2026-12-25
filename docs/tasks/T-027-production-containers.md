# T-027 · Contenedores de producción y guía de deploy

- Estado: Lista · Depende de: T-026, T-031

## Por qué
El `Dockerfile` de producción usa una imagen `openjdk` retirada y corre como administrador.

## Incluye
- Un solo `Dockerfile` por parte, para local y producción: capas, usuario sin privilegios, chequeo de salud y versiones fijas.
- Compose que levanta todo con un comando y datos de demo.
- `docs/DEPLOY.md`: variables, orden y vuelta atrás. Quitar `compose.yaml` viejo y la configuración de hosting sin uso.
- Workflow de CI con `verify.sh`, solo manual (`workflow_dispatch`), por si vuelve a haber minutos.

## Criterios
- [ ] Desde un clon limpio, un comando levanta la app y el recorrido funciona
- [ ] Los contenedores no corren como root

## Notas y resultado

_(las completa quien implementa: PR, decisiones, salida de los tests, pendientes)_
