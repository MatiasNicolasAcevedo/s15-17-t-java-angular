# 0003 · El esquema lo define Flyway

- Estado: Aceptado · Fecha: 2026-12-25 · Tarea: T-020

## Contexto
Hibernate creaba y cambiaba las tablas solo (`ddl-auto=update`). No quedaba historia, no se podía revisar un cambio y algunas reglas se perdían: a una base que ya existía nunca le agregó el correo único.

## Decisión
- Las tablas salen de `src/main/resources/db/migration`. Hibernate queda en `validate`: si una entidad y su tabla no coinciden, la app no arranca.
- `V1` es el esquema que creaba Hibernate, más el correo único sin distinguir mayúsculas, el rol obligatorio y dos índices para buscar reservas.
- Una migración mergeada no se edita: se agrega otra.
- No se adoptan las bases viejas (`baseline-on-migrate`): marcaría como aplicado un esquema al que le faltan esas reglas. No hay datos reales que conservar; en local se recrea con `docker compose down -v`.

## Alternativas
- **Liquibase:** hace lo mismo con archivos propios; acá alcanza con SQL.
- **Seguir con `update`:** cómodo al principio, pero no sirve para publicar.
