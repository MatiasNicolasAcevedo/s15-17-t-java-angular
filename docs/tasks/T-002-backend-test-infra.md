# T-002 · Tests del back con PostgreSQL real

- Estado: En revisión · Depende de: —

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
- [x] `./scripts/verify.sh --server` en verde sin `env.properties` y con más de cero tests
- [x] Romper a mano la emisión del token hace fallar un test
- [x] La cobertura tiene umbral en el `pom.xml`

## Notas y resultado

- `verify.sh --server`: 7 tests, 31,2 % de líneas, umbral 31 %, sin `env.properties` presente.
- Con el correo del token cambiado a mano, falla `AuthFlowTest.loginTokenOpensAProtectedEndpoint`.
- Testcontainers fijado en 1.21.4: la versión que trae Spring Boot 3.2 no habla con Docker 29. Se quita en T-020.
- `DB_DRIVER_CLASS_NAME` y `DB_DIALECT` dejan de existir: la app solo usa PostgreSQL.
- La cobertura no cuenta el código que generan Lombok y MapStruct, así que no se compara con el 9,4 % de octubre.
- Las reservas no se caracterizaron: sus reglas cambian enteras en T-021.
