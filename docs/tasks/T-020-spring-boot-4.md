# T-020 · Spring Boot 4, Java 21 y migraciones

- Estado: Lista · Depende de: T-001, T-003

## Por qué
Spring Boot 3.2 no recibe parches. El esquema lo cambia Hibernate solo y no queda historia.

## Incluye
- Java 21, Spring Boot 4, jjwt, springdoc, MapStruct y Testcontainers en su versión estable actual (comprobarla al empezar).
- Flyway con el esquema inicial, `ddl-auto=validate` y ADR.
- Quitar `cascade = ALL` de `QualitiesEntity.workspaces`: borrar un servicio puede borrar espacios.

- `UNIQUE` del correo en la primera migración: Hibernate no lo agrega a una base que ya existía (T-003).

## Criterios
- [ ] Todos los tests anteriores pasan sin debilitarse
- [ ] La app arranca con una base vacía y el esquema sale solo de Flyway
- [ ] Borrar un servicio no borra espacios (test)

## Notas y resultado

_(las completa quien implementa: PR, decisiones, salida de los tests, pendientes)_
