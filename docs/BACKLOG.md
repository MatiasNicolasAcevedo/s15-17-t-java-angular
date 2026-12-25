# Backlog

Única cola del proyecto. Se toma de arriba hacia abajo; las 👤 son del dueño y no frenan al resto. Próximo ID libre: **T-032**.

## En revisión

- [T-019](tasks/T-019-closeout-plan.md) · Plan de cierre para portfolio

## Iteración 1 · Base segura

| Tarea | Qué resuelve | Depende de |
|---|---|---|
| [T-002](tasks/T-002-backend-test-infra.md) | Tests del back con PostgreSQL real, cobertura y dependencias sobrantes fuera | — |
| [T-013](tasks/T-013-frontend-test-infra.md) | Front actualizado, con tests y conectado al back local | — |
| [T-001](tasks/T-001-externalize-jwt-secret.md) | Secreto, CORS, Swagger y tareas programadas por configuración | T-002 |
| [T-003](tasks/T-003-enforce-resource-ownership.md) | Permisos por dueño y rol, y errores HTTP correctos | T-002 |

**Punto sano para frenar:** nadie toca datos ajenos y el login de la app funciona en local.

## Iteración 2 · Recorrido completo

| Tarea | Qué resuelve | Depende de |
|---|---|---|
| [T-020](tasks/T-020-spring-boot-4.md) | Spring Boot 4, Java 21 y migraciones con Flyway | T-001, T-003 |
| [T-021](tasks/T-021-reservations-api.md) | API de reservas: disponibilidad, precio y cancelación | T-020 |
| [T-022](tasks/T-022-catalog-api.md) | API de espacios con búsqueda y datos de demo | T-021 |
| [T-023](tasks/T-023-design-system.md) | Diseño nuevo: base visual, inicio, ingreso y registro | T-013 |
| [T-024](tasks/T-024-explore-and-book.md) | Explorar, ver un espacio y reservar | T-022, T-023 |
| [T-025](tasks/T-025-my-bookings.md) | Mis reservas y perfil | T-024 |
| [T-031](tasks/T-031-reviews.md) | Opiniones reales de quien ya fue | T-025 |
| [T-026](tasks/T-026-admin-panel.md) | Panel de administración de espacios | T-024 |

**Punto sano para frenar:** el [recorrido de la demo](specs/demo-journey.md) se puede hacer entero en local.

## Iteración 3 · Portfolio (`v1.0.0`)

| Tarea | Qué resuelve | Depende de |
|---|---|---|
| [T-017](tasks/T-017-e2e-smoke-tests.md) | Recorridos de punta a punta y accesibilidad, 375 y 1280 px | T-026, T-031 |
| [T-027](tasks/T-027-production-containers.md) | Contenedores de producción y guía de deploy | T-026, T-031 |
| [T-028](tasks/T-028-online-demo.md) | Demo online con la API simulada en el navegador | T-017 |
| [T-029](tasks/T-029-readme-release.md) | README con capturas nuevas, licencia y notas de versión | T-028 |
| [T-030](tasks/T-030-trailer.md) | Tráiler y recorrido con voz | T-028 |

## Del dueño

- 👤 [T-010](tasks/T-010-protect-main.md) · Proteger `main`
- 👤 [T-011](tasks/T-011-rotate-production-jwt-secret.md) · Apagar el deploy viejo o cambiarle el secreto

## Backlog (sin refinar, después de `v1.0.0`)

- Token en cookie `httpOnly` en lugar de `localStorage`
- Límite de intentos de login, si se publica el back
- Recordatorios por correo

## Hecho

- T-000 · Auditoría inicial y guías para agentes (PR 1)

Las tareas T-004 a T-009, T-012, T-014 a T-016 y T-018 del plan de octubre se unieron a las de arriba; el texto original está en `docs/archive/tasks/`.
