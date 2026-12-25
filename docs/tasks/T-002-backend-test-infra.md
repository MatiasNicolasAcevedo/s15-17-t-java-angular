# T-002 · Tests del back con PostgreSQL real

- Estado: Lista · Depende de: —

## Por qué
Los tests están apagados en el `pom.xml` y el único que hay necesita una base levantada a mano. Sin red no se puede tocar seguridad ni versiones.

## Incluye
- Quitar `skipTests`; Testcontainers con la imagen de `docker-compose.yml` ([ADR 0001](../adr/0001-testcontainers-postgres.md)); los tests no leen `env.properties`.
- JaCoCo con umbral, sin contar código generado.
- Quitar `spring-cloud-config-server`, `mysql-connector-j` y el pin de `spring-security-web`; PostgreSQL como driver por defecto.
- Tests del comportamiento actual de registro, login y acceso con token.
- `verify.sh`: decir cuántos tests corrieron y fallar si fueron cero.

## No incluye
Cambiar reglas de seguridad ni versiones mayores.

## Criterios
- [ ] `./scripts/verify.sh --server` en verde sin `env.properties` y con más de cero tests
- [ ] Romper a mano la emisión del token hace fallar un test
- [ ] La cobertura tiene umbral en el `pom.xml`

## Notas y resultado

_(las completa quien implementa: PR, decisiones, salida de los tests, pendientes)_
