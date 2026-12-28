# AGENTS.md

Instrucciones para cualquier agente que llega sin contexto. Lo que cambia (salud, decisiones, próximo paso) está en `docs/STATUS.md`; la única cola es `docs/BACKLOG.md`.

## 1. Proyecto y mapa

WoodWork: reservas de espacios de coworking por hora. Proyecto de equipo de No Country (2024) que se termina como pieza de portfolio. El repo dice «angular», pero el front es React. A dónde va: [`docs/specs/demo-journey.md`](docs/specs/demo-journey.md).

```
backend/coworkProject/   API ("server"), Spring Boot   → su AGENTS.md
frontend/                SPA ("client"), React + Vite  → su AGENTS.md
e2e/                     pruebas de punta a punta (Playwright)
scripts/                 verify.sh (control de calidad) · dev.sh (entorno local) · e2e.sh
docker-compose.yml       db (siempre) · server y client (profile app); docker-compose.prod.yml, en un servidor
docs/                    STATUS · BACKLOG · DESIGN · DEPLOY · DEMO · tasks/ · specs/ · agents/ · adr/ · audits/
```

## 2. Stack (versiones reales)

Java 21 · Spring Boot 4.2.1 · Spring Security + jjwt 0.13.0 · Spring Data JPA (Hibernate) con Flyway · PostgreSQL 18 · MapStruct 1.6.3 · Lombok · springdoc 3.3 · Maven Wrapper · React 19 · TypeScript 6 estricto · Vite 8 · React Router 8 · Tailwind 4 · Vitest 5 · ESLint 10 · Node 24 (`.nvmrc`; funciona con 22.22.2 o posterior).

## 3. Comandos

| Qué | Comando (desde la raíz) |
|---|---|
| Control de calidad (build, lint y tests) | `./scripts/verify.sh` · `--server` · `--client`; detalle en `.verify-logs/` |
| Desarrollo (base, back y front) | `./scripts/dev.sh` (`Ctrl+C` corta; `--down` apaga la base) |
| Punta a punta (celular y escritorio) | `./scripts/e2e.sh` · `--keep` solo levanta la app; `E2E_BROWSER=firefox` o `webkit`, otro navegador |
| Demo online en local (API simulada, sin back) | `cd frontend && npm run dev:demo` → http://localhost:5173/demo/ · sus pruebas: `./scripts/e2e.sh --demo` |
| Filmar el tráiler y el recorrido (`ffmpeg`) | [VIDEO](docs/VIDEO.md) |
| Cuentas de demo (perfil `demo`, activo en local) | `vera@woodwork.local` y `admin@woodwork.local` / `Demo1234!` |
| Todo en contenedores | `docker compose --profile app up -d --build --wait` |
| Un test del back | `cd backend/coworkProject && ./mvnw test -Dtest='Clase#metodo'` |
| Un test del front | `cd frontend && npx vitest run <archivo>` |

## 4. Cómo se trabaja

1. Leé `docs/STATUS.md` y `docs/BACKLOG.md`, y mirá los PR abiertos.
2. Primero lo que está en vuelo: cambios pedidos o PR aprobados sin mergear. Después, la primera tarea de la cola cuyas dependencias estén mergeadas. Las 👤 son del dueño y no frenan.
3. Implementá con [`docs/agents/implementer.md`](docs/agents/implementer.md): una rama y un PR por tarea, con tests y docs. En una falla, primero el test que la reproduce.
4. Otro agente revisa en una **sesión nueva** con [`docs/agents/reviewer.md`](docs/agents/reviewer.md). Quien implementó mergea con esa aprobación sobre el último commit y `verify.sh` en verde en local. No se espera a GitHub Actions: no hay minutos.
5. Si algo depende del dueño, preguntá una vez y seguí con otra tarea.

## 5. Configuración

- **Regla:** todo archivo con valores por entorno tiene su `.example` commiteado; el real está en `.gitignore`. Nunca leas ni commitees los reales.
- Back: `backend/coworkProject/src/main/resources/env.properties.example` → `env.properties` en la misma carpeta (se lee del **classpath**).
- Front: `frontend/.env.example` → `frontend/.env`.
- Servidor: `.env.prod.example` → `.env.prod` ([DEPLOY](docs/DEPLOY.md)).
- Al agregar o renombrar una variable, en el mismo PR: `.example`, `docker-compose.yml`, `docs/SETUP.md` y README.

## 6. Convenciones del código

- Back: `controller → service (interfaz + impl) → repository`; DTOs en `dto/request|response` con Bean Validation; nunca devolver entidades. En código nuevo, inyección por constructor.
- Front: componentes funcionales, Tailwind en `className`, llamadas a la API solo en `src/services/`, formularios con React Hook Form. 2 espacios.
- La demo online repite las reglas del back en `frontend/src/demo/`: una regla o un mensaje que cambia en el back, cambia ahí en el mismo PR.
- Textos de la app en español rioplatense; código y commits en inglés.
- Tests: [docs/TESTING.md](docs/TESTING.md).

## 7. Git

Rama `<tipo>/T-NNN-slug` desde `main` (o la que asigne el entorno, por ejemplo `claude/t-NNN-slug`), Conventional Commits en inglés con `Refs: T-NNN`, squash. Detalle: [CONTRIBUTING](CONTRIBUTING.md).

## 8. Límites

- No commitear ni pushear a `main`, no usar force push, no mergear sin revisión independiente aprobada.
- No leer ni subir `.env` ni `env.properties`; no poner secretos en docs, PR ni chats.
- No borrar, deshabilitar ni debilitar tests, ni bajar umbrales.
- Versiones mayores, esquema de la base, seguridad y deploy: solo si la tarea lo pide.
- Nada de arreglos de paso: lo que aparezca va al Backlog.

## 9. Trampas

- `env.properties` en la raíz del módulo no se lee: el arranque falla con las credenciales sin resolver.
- Los tests del back necesitan Docker corriendo (PostgreSQL descartable con Testcontainers); no usan `env.properties` ni la base de desarrollo.
- Los errores del back salen como `application/problem+json`: `detail` se muestra a la persona y `errors` trae los campos. Se agregan en `GlobalExceptionHandler`, no en los controllers.
- Puertos 5173, 8080 o 5432 ocupados: cortá lo que haya quedado de una corrida anterior.
- En la nube (Docker Hub, Maven y certificado del proxy): [SETUP](docs/SETUP.md) → «Agentes en la nube».
- `docs/archive/` y las auditorías viejas son historia: leelas solo si la tarea las enlaza.
