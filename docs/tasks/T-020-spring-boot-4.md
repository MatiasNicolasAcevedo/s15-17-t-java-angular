# T-020 · Spring Boot 4, Java 21 y migraciones

- Estado: En revisión · Depende de: T-001, T-003

## Por qué
Spring Boot 3.2 no recibe parches. El esquema lo cambia Hibernate solo y no queda historia.

## Incluye
- Java 21, Spring Boot 4, jjwt, springdoc, MapStruct y Testcontainers en su versión estable actual (comprobarla al empezar).
- Flyway con el esquema inicial, `ddl-auto=validate` y ADR.
- Quitar `cascade = ALL` de `QualitiesEntity.workspaces`: borrar un servicio puede borrar espacios.
- `UNIQUE` del correo en la primera migración: Hibernate no lo agrega a una base que ya existía (T-003).

## Criterios
- [x] Todos los tests anteriores pasan sin debilitarse
- [x] La app arranca con una base vacía y el esquema sale solo de Flyway
- [x] Borrar un servicio no borra espacios (test)

## Notas y resultado

- Spring Boot 4.2.1, Java 21, jjwt 0.13.0, springdoc 3.3.1, MapStruct 1.6.3, Testcontainers 2 (la versión de Boot) y JaCoCo 0.8.16. Migraciones en el [ADR 0003](../adr/0003-flyway-migrations.md).
- `verify.sh --server`: 35 tests, 82 % de líneas. No se quitó ni se aflojó ninguno.
- Comparación de la versión anterior con la nueva, jar contra jar: 222 pedidos iguales (sin sesión, token inválido, `USER`, otro `USER` y `ADMIN`, con cuerpos rotos). Encontró dos fallas que los tests no miraban, ya corregidas y con test: el nombre de un servicio se perdía por el paso a Jackson 3, y un número `null` ocultaba los errores por campo.
- Diferencias que quedan y no afectan al front: los errores ya no traen `type` ni `instance`, el 413 se llama «Content Too Large» y cambian las cabeceras de caché de Swagger.
- El `cascade` ya se había quitado en T-003, con su test.
- La base local de antes de esta tarea hay que recrearla: `docker compose down -v` (README, «Problemas frecuentes»).
- `Dockerfile` de producción: solo se pasó a imágenes con Java 21, porque la anterior no podía correr este código. El resto es T-027. Sin probar en la nube: falla por el certificado del proxy.
