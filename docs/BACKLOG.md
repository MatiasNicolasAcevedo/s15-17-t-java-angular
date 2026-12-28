# Backlog

Única cola del proyecto. Se toma de arriba hacia abajo; las 👤 son del dueño y no frenan al resto. Próximo ID libre: **T-034**.

## En revisión

- [T-030](tasks/T-030-trailer.md) · Tráiler y recorrido con subtítulos (PR 21)

## Iteración 1 · Base segura

Terminada.

**Punto sano para frenar:** nadie toca datos ajenos y el login de la app funciona en local.

## Iteración 2 · Recorrido completo

Terminada.

**Punto sano para frenar:** el [recorrido de la demo](specs/demo-journey.md) se puede hacer entero en local.

## Iteración 3 · Portfolio (`v1.0.0`)

Todas las tareas están hechas o en revisión. Para publicar la versión faltan solo los pasos del dueño.

## Del dueño

- 👤 Licencia MIT: falta el acuerdo del equipo de 2024
- 👤 Dar acceso a ElevenLabs, o elegir otra voz, para narrar el recorrido: [VIDEO](VIDEO.md)
- 👤 Publicar `v1.0.0`: [notas y pasos](releases/v1.0.0.md)
- 👤 Crear el repositorio de las demos y activar Pages: [DEMO](DEMO.md)
- 👤 [T-010](tasks/T-010-protect-main.md) · Proteger `main`
- 👤 [T-011](tasks/T-011-rotate-production-jwt-secret.md) · Apagar el deploy viejo o cambiarle el secreto

## Backlog (sin refinar, después de `v1.0.0`)

- Token en cookie `httpOnly` en lugar de `localStorage`
- Cerrar las sesiones abiertas al cambiar la contraseña
- Límite de intentos de login, si se publica el back
- Volver a pedir las ciudades del buscador si la primera vez fallaron
- Quitar los metadatos de las fotos subidas: pueden incluir la ubicación
- Recordatorios por correo
- Con «Atrás» después de cerrar sesión, la cuenta siguiente todavía puede caer en el pase de la anterior, sin ver sus datos
- Probar que, si la sesión vence, al ingresar se vuelve a la misma página
- Demo online: avisar que falta lugar si otra demo llenó el almacenamiento del navegador
- Demo online: renovar los datos a los 5 días y no a los 7, para que Vera siempre tenga una próxima reserva

## Hecho

- [T-033](tasks/T-033-logout.md) · Cerrar sesión no arrastra la página anterior (PR 20)
- [T-029](tasks/T-029-readme-release.md) · README con capturas nuevas y notas de versión (PR 19)
- [T-032](tasks/T-032-lost-click.md) · El primer clic en «Crear cuenta» se perdía (PR 18)
- [T-028](tasks/T-028-online-demo.md) · Demo online (PR 17)
- [T-027](tasks/T-027-production-containers.md) · Contenedores de producción y guía de deploy (PR 16)
- [T-017](tasks/T-017-e2e-smoke-tests.md) · Punta a punta y accesibilidad (PR 15)
- [T-026](tasks/T-026-admin-panel.md) · Panel de administración (PR 14)
- [T-031](tasks/T-031-reviews.md) · Opiniones reales de quien ya fue (PR 13)
- [T-025](tasks/T-025-my-bookings.md) · Mis reservas y perfil (PR 12)
- [T-024](tasks/T-024-explore-and-book.md) · Explorar, ver un espacio y reservar (PR 11)
- [T-023](tasks/T-023-design-system.md) · Diseño nuevo: base visual, inicio, ingreso y registro (PR 10)
- [T-022](tasks/T-022-catalog-api.md) · API de espacios con búsqueda y datos de demo (PR 9)
- [T-021](tasks/T-021-reservations-api.md) · API de reservas: disponibilidad, precio y cancelación (PR 8)
- [T-020](tasks/T-020-spring-boot-4.md) · Spring Boot 4, Java 21 y migraciones con Flyway (PR 7)
- [T-003](tasks/T-003-enforce-resource-ownership.md) · Permisos por dueño y rol, y errores HTTP correctos (PR 6)
- [T-013](tasks/T-013-frontend-test-infra.md) · Front actualizado, con tests y conectado al back local (PR 5)
- [T-001](tasks/T-001-externalize-jwt-secret.md) · Configuración sensible fuera del código (PR 4)
- [T-002](tasks/T-002-backend-test-infra.md) · Tests del back con PostgreSQL real (PR 3)
- [T-019](tasks/T-019-closeout-plan.md) · Plan de cierre (PR 2)
- T-000 · Auditoría inicial y guías para agentes (PR 1)

Las tareas T-004 a T-009, T-012, T-014 a T-016 y T-018 del plan de octubre se unieron a las de arriba; el texto original está en `docs/archive/tasks/`.
