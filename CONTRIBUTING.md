# Cómo contribuir

Flujo para personas y agentes. Instrucciones para agentes: [AGENTS.md](AGENTS.md).

## 1. Ramas

`main` siempre en verde (hasta T-013, salvo el lint del front); nadie commitea directo ahí. Una rama corta por tarea, `<tipo>/T-NNN-slug`, desde `main` actualizado. Tipos: `feat`, `fix`, `test`, `refactor`, `chore`, `docs`, `ci`, `build`, `perf`. Si `main` avanzó, incorporalo con merge: no se usa force push.

## 2. Commits (Conventional Commits)

```
tipo(alcance): descripción en imperativo, en inglés

Cuerpo opcional: el porqué.

Refs: T-NNN
```

- Alcances: `server`, `client`, `infra`, `docs`, `board`. Ej.: `fix(server): read JWT secret from configuration`.
- Atómicos (un cambio lógico por commit). `!` y `BREAKING CHANGE:` para cambios incompatibles.
- Prohibido: "wip", "fix", "cambios", "Update README.md".

## 3. Pull requests

Uno por tarea, con el [template](.github/pull_request_template.md) completo. El título es un Conventional Commit: con squash, es el commit final.

## 4. Revisión y control local

- Este repositorio no gasta minutos de GitHub Actions: el control es `./scripts/verify.sh` en local, y su resultado real va en el PR. Quien revisa lo corre de nuevo.
- La revisión va en una **sesión nueva**, con [docs/agents/reviewer.md](docs/agents/reviewer.md), y termina en un comentario: `APROBADO`, `CAMBIOS REQUERIDOS` o `DECIDE EL DUEÑO`.

## 5. Merge

Squash. Lo hace quien implementó, con la revisión aprobada sobre el último commit.

## 6. Protección de `main`

Tarea del dueño: [T-010](docs/tasks/T-010-protect-main.md).

## 7. Versiones

Se etiqueta `v1.0.0` al cerrar la iteración 3, solo con el pedido del dueño.

## Configuración

Regla permanente: **todo archivo de configuración con valores por entorno tiene su `.example` commiteado y el real en `.gitignore`.** Todo cambio que agregue o renombre una variable actualiza en el mismo PR: el `.example`, [docs/SETUP.md](docs/SETUP.md#variables), el README y `docker-compose.yml`. Los valores de ejemplo son inventados y válidos para local (secretos: `openssl rand -base64 32`).

## Tests

Reglas en [docs/TESTING.md](docs/TESTING.md#4-reglas-para-todas-las-tareas): tests en el mismo PR, bugfix con test que falla primero, nada de borrar o debilitar tests.
