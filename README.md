<div align="center">

# WoodWork

**Un lugar para trabajar, por hora.** Buscás un coworking, ves cuántos lugares quedan en cada media hora y reservás.

![Java 21](https://img.shields.io/badge/Java-21-orange) ![Spring Boot 4.2](https://img.shields.io/badge/Spring%20Boot-4.2-6DB33F) ![React 19](https://img.shields.io/badge/React-19-61DAFB) ![TypeScript 6](https://img.shields.io/badge/TypeScript-6-3178C6) ![PostgreSQL 18](https://img.shields.io/badge/PostgreSQL-18-4169E1)

<img src="docs/images/inicio.webp" alt="Inicio de WoodWork: el buscador y una mesa larga con personas trabajando y sillas libres" width="820">

[Probarlo](#probarlo) · [Capturas](#capturas) · [Decisiones técnicas](#decisiones-técnicas) · [Levantarlo en local](#levantar-el-proyecto-en-local) · [Quién hizo qué](#quién-hizo-qué)
</div>

## Qué es

Una app web para reservar espacios de coworking, para celular y escritorio. Su idea central: un espacio no está «libre» u «ocupado», tiene **lugares** libres en cada media hora. La pantalla lo muestra como una franja de barras y el servidor lo controla al reservar.

Empezó en 2024 como proyecto de equipo de la simulación laboral de [No Country](https://www.nocountry.tech) (cohorte s15-17) y se retomó en 2026 para terminarlo. El nombre del repo dice «angular», pero el front es **React**.

| Quien visita | Quien tiene cuenta | Quien administra |
|---|---|---|
| busca por ciudad, día, personas, precio y servicios | reserva, recibe un pase con código y cancela | ve la ocupación de cada espacio en el día |
| ve cada espacio, su disponibilidad y las opiniones | opina sobre los espacios a los que ya fue | busca reservas por persona, código o espacio |
| comparte una búsqueda: queda en la dirección | edita sus datos y su contraseña | agrega, edita, oculta y borra espacios, con fotos |

## Probarlo

Con Git y Docker:

```bash
git clone https://github.com/MatiasNicolasAcevedo/s15-17-t-java-angular.git
cd s15-17-t-java-angular
docker compose --profile app up -d --build --wait
```

Abrí http://localhost:5173 y seguí a Vera, que el jueves necesita un lugar para ella y dos colegas:

1. En el inicio, elegí Córdoba, el próximo jueves y 3 personas.
2. Filtrá por «Zona de silencio» y «Patio o terraza», y entrá a Casa Roble.
3. Elegí un horario en la franja y tocá «Continuar».
4. Tocá «Entrar como Vera»: volvés al mismo punto. Confirmá y recibís el pase.
5. En «Mis reservas», cancelá una u opiná sobre una visita pasada.
6. Cerrá la sesión, tocá «Entrar como administración», elegí ese jueves en el Panel y buscá la reserva de Vera.

También hay una **demo que corre entera en el navegador**, sin back ni base. Con Node 24 y lo anterior apagado (`docker compose --profile app down -v`), porque usa el mismo puerto: `cd frontend && npm ci && npm run dev:demo`, y abrí http://localhost:5173/demo/. Más detalle en [DEMO](docs/DEMO.md).

## Capturas

De la app con sus datos de demo.

**Elegir horario.** El número es la cantidad de lugares libres en esa media hora.

<img src="docs/images/horario.webp" alt="Franja horaria de Casa Roble con los lugares libres por media hora, de 10:00 a 12:30 elegido, y el total" width="820">

**Buscar**

<img src="docs/images/explorar.webp" alt="Cuatro espacios con lugar el jueves en Córdoba, con filtros de precio y servicios" width="820">

**Mis reservas**

<img src="docs/images/reservas.webp" alt="Mis reservas: el pase de la próxima, con su código, y las visitas pasadas" width="820">

**Panel de administración**

<img src="docs/images/panel.webp" alt="Panel con la ocupación de cada espacio por media hora" width="820">

**En el celular**

<img src="docs/images/celular.webp" alt="Búsqueda, horario, reservas y panel en un celular" width="820">

## Decisiones técnicas

| Decisión | Dónde verla |
|---|---|
| **Dos personas no pueden quedarse con el último lugar.** Reservar bloquea la fila del espacio antes de contar; un test manda ocho pedidos a la vez y solo uno se confirma. | [reglas](docs/specs/reservations.md) · [`ReservationServiceImpl`](backend/coworkProject/src/main/java/org/example/coworkproject/service/impl/ReservationServiceImpl.java) · [test](backend/coworkProject/src/test/java/org/example/coworkproject/ReservationTest.java) |
| **La capacidad se cuenta por media hora**, no sumando todas las reservas que tocan el horario: así no se rechazan reservas que entran. | [`SeatMap`](backend/coworkProject/src/main/java/org/example/coworkproject/service/SeatMap.java) |
| **Los permisos los decide la API**, por dueño y por rol. La app solo esconde lo que no corresponde. | [ADR 0002](docs/adr/0002-authorization-model.md) · [test](backend/coworkProject/src/test/java/org/example/coworkproject/OwnershipTest.java) |
| **Los tests del back usan PostgreSQL**, la misma base que la app, en un contenedor que se crea y se borra solo. | [ADR 0001](docs/adr/0001-testcontainers-postgres.md) |
| **El esquema de la base cambia solo con migraciones** de Flyway. | [ADR 0003](docs/adr/0003-flyway-migrations.md) |
| **El recorrido entero se prueba en un navegador**, a 1280 y 375 px, y axe revisa la accesibilidad de cada pantalla. | [recorridos](e2e/tests) |
| **La demo del navegador pasa los mismos recorridos** que la app con su back. | [DEMO](docs/DEMO.md) · [API simulada](frontend/src/demo) |
| **Contenedores sin root, listos para ir detrás de un proxy con HTTPS**, con copia de la base y vuelta atrás probadas en local. | [DEPLOY](docs/DEPLOY.md) |

Componentes, modelo de datos y endpoints: [ARCHITECTURE](docs/ARCHITECTURE.md). Colores, tipografía y piezas: [DESIGN](docs/DESIGN.md).

## Qué está simulado

- **El pago.** Los lugares, los precios y las cancelaciones los controla la API, pero no se cobra nada ni se piden datos de tarjeta. La app lo dice antes de confirmar.
- **Los espacios, las cuentas y las opiniones de la demo.** Son ficticios, y las imágenes son ilustraciones hechas para este proyecto.
- **La API, solo en la demo del navegador.** Los datos quedan en ese navegador.

Lo que falta está en el [backlog](docs/BACKLOG.md).

## Stack

| Parte | Tecnologías |
|---|---|
| Back (`backend/coworkProject/`) | Java 21, Spring Boot 4.2, Spring Security con JWT, Spring Data JPA, Flyway, MapStruct, springdoc |
| Front (`frontend/`) | React 19, TypeScript 6, Vite 8, React Router 8, Tailwind 4, React Hook Form |
| Pruebas | JUnit y Testcontainers, Vitest y MSW, Playwright y axe |
| Infraestructura | PostgreSQL 18, Docker Compose, nginx |

## Levantar el proyecto en local

### Prerrequisitos

| Herramienta | Versión | Cómo comprobarla | Cómo instalarla |
|---|---|---|---|
| Git | cualquiera | `git --version` | [git-scm.com](https://git-scm.com) |
| Docker + Compose v2 | Docker 24+ | `docker compose version` | [Docker Desktop](https://docs.docker.com/get-docker/) |
| JDK (solo opción B) | 21 (Temurin) | `java -version` | [SDKMAN](https://sdkman.io): `sdk env install` en la raíz (lee `.sdkmanrc`) (sin probar) |
| Node.js (solo opción B) | 24 LTS | `node -v` | [nvm](https://github.com/nvm-sh/nvm): `nvm install` en la raíz (lee `.nvmrc`) (sin probar) |

Maven no hace falta: se usa el wrapper (`./mvnw`).

### Configurar variables de entorno

Cada parte tiene un archivo de ejemplo commiteado. **Los valores sirven tal cual para local**: copialos sin editar. El archivo real está en `.gitignore`.

| Archivo de ejemplo | Copiar a | Quién lo lee | Qué contiene |
|---|---|---|---|
| `backend/coworkProject/src/main/resources/env.properties.example` | `backend/coworkProject/src/main/resources/env.properties` | Spring (`spring.config.import`, desde el **classpath**) | DB, secreto JWT, CORS |
| `frontend/.env.example` | `frontend/.env` | Vite (`VITE_*`) | URL de la API |

Desde la raíz del repo:

```bash
cp backend/coworkProject/src/main/resources/env.properties.example backend/coworkProject/src/main/resources/env.properties
```

```bash
cp frontend/.env.example frontend/.env
```

Detalle de cada variable: [docs/SETUP.md](docs/SETUP.md#variables). Para un servidor: [docs/DEPLOY.md](docs/DEPLOY.md).

### Opción A · Todo en contenedores (la más simple)

Solo necesitás Git y Docker. Desde la raíz del repo (con los `.example` ya copiados; si no, se usan los valores del ejemplo igual):

```bash
docker compose --profile app up -d --build --wait
```

Resultado esperado: `Container woodwork-db-1 Healthy`, `Container woodwork-server-1 Healthy`, `Container woodwork-client-1 Healthy`. La primera vez tarda unos minutos (descarga dependencias).

| Qué | URL |
|---|---|
| Front | http://localhost:5173 |
| API | http://localhost:8080/v1/api (health: `/v1/api/render/health`) |
| Swagger | http://localhost:8080/swagger-ui |

El perfil `demo` carga 10 espacios ficticios, reservas alrededor de la fecha de hoy y dos cuentas, con la contraseña `Demo1234!`:

| Cuenta | Para qué |
|---|---|
| `vera@woodwork.local` | reservar: tiene reservas pasadas, una próxima y una cancelada |
| `admin@woodwork.local` | administrar espacios y ver las reservas de cada día |

Apagar y borrar los datos:

```bash
docker compose --profile app down -v
```

### Opción B · Desarrollo (DB en contenedor, back y front locales)

**Inicio rápido:** `./scripts/dev.sh` hace todos los pasos de abajo, espera los health checks, carga los datos de demo y muestra las URLs. `Ctrl+C` corta back y front; `./scripts/dev.sh --down` apaga la DB.

**Paso a paso** (lo mismo, a mano):

1. **Clonar.**
   ```bash
   git clone https://github.com/MatiasNicolasAcevedo/s15-17-t-java-angular.git
   ```
   ```bash
   cd s15-17-t-java-angular
   ```
   Resultado esperado: `ls` muestra `backend/ frontend/ docs/ scripts/ docker-compose.yml`.

2. **Fijar versiones de Java y Node** (raíz). Con SDKMAN y nvm; este paso quedó sin probar.
   ```bash
   sdk env install
   ```
   ```bash
   nvm install
   ```
   Resultado esperado: `java -version` → 21, `node -v` → v24.

3. **Copiar la configuración** (raíz): los dos `cp` de [Configurar variables de entorno](#configurar-variables-de-entorno).
   Resultado esperado: `ls backend/coworkProject/src/main/resources/` muestra `env.properties`.

4. **Levantar la DB** (raíz).
   ```bash
   docker compose up -d --wait
   ```
   Resultado esperado: `Container woodwork-db-1 Healthy`.

5. **Levantar el back** (desde `backend/coworkProject/`, en una terminal aparte).
   ```bash
   SPRING_PROFILES_ACTIVE=demo ./mvnw spring-boot:run
   ```
   Sin `SPRING_PROFILES_ACTIVE=demo` arranca vacío. Resultado esperado: `Started CoworkProjectApplication in ... seconds`. Chequeo:
   ```bash
   curl http://localhost:8080/v1/api/render/health
   ```
   → `Server is awake and running!`

6. **Levantar el front** (desde `frontend/`, en otra terminal).
   ```bash
   npm ci
   ```
   ```bash
   npm run dev
   ```
   Resultado esperado: `Local: http://localhost:5173/`. Abrí esa URL: se ve la home de WoodWork.

7. **Iniciar sesión** en http://localhost:5173/login con `vera@woodwork.local` / `Demo1234!` → muestra los espacios.

8. **Verificar** (raíz):
   ```bash
   ./scripts/verify.sh
   ```
   Resultado esperado: una línea `verify: server: ... · client: ...`.

9. **Apagar y limpiar**: `Ctrl+C` en las terminales del back y del front, y desde la raíz:
    ```bash
    docker compose down -v
    ```
    Resultado esperado: `Volume woodwork_db-data Removed`.

### Windows

- Usá **Git Bash** o **WSL** para los `.sh`. En PowerShell/CMD: `mvnw.cmd spring-boot:run` en lugar de `./mvnw` y `copy` en lugar de `cp` (con `\` en las rutas).
- Antes de clonar: `git config --global core.autocrlf input` (los scripts necesitan finales de línea LF).
- Docker Desktop con el backend WSL 2.

### Problemas frecuentes

| Síntoma | Causa | Solución |
|---|---|---|
| `password authentication failed` o `${DB_USER}` en el error al arrancar el back | `env.properties` no está en el classpath (p. ej. en `backend/coworkProject/`) | Copialo a `src/main/resources/env.properties` |
| `Connection to localhost:5432 refused` | La DB no está levantada | `docker compose up -d --wait` |
| `Found non-empty schema(s) "public" but no schema history table` | La base local es de antes de Flyway (T-020) | `docker compose down -v && docker compose up -d --wait`: borra los datos locales |
| `failed to bind host port ... 5173` / `8080` / `5432: address already in use` | Otro proceso usa el puerto (un `npm run dev` o un Postgres local) | Cortalo, o cambiá el puerto ([SETUP](docs/SETUP.md#puertos)) |
| `./mvnw: Permission denied` | Clon viejo sin bit de ejecución | `chmod +x backend/coworkProject/mvnw` |

Las dos opciones se siguieron el 2026-12-28 desde un clon limpio, en Linux, con Java 21 y Node 22 (opción B) o 24 (imagen). macOS y Windows, sin probar.

## Tests y calidad

| Comando | Qué hace |
|---|---|
| `./scripts/verify.sh` | build, lint y tests de las dos partes (`--server` o `--client`, una sola). Los del back necesitan Docker corriendo |
| `./scripts/e2e.sh` | el recorrido completo en un navegador, a tamaño de celular y de escritorio (`--demo`, contra la demo) |

Resultados y fechas en [STATUS](docs/STATUS.md); estrategia en [TESTING](docs/TESTING.md). El repo está preparado para trabajar con agentes: [AGENTS](AGENTS.md) y [CONTRIBUTING](CONTRIBUTING.md).

## Quién hizo qué

**2024 · El equipo.** Doce personas hicieron la primera versión: la idea, el diseño, la marca, el modelo, la API y las pantallas. Quedan su [video](https://youtu.be/Ez0-VTziXIk) y su [diseño en Figma](https://www.figma.com/design/V6jOW9y46O1DyyN7e4nGNK/WoodWork?node-id=32-63&t=gq9Hx6rSl6M7aesD-1).

| Nombre | Rol | Link |
|---|---|---|
| Diego Gonzalez | Team Lead | [Portfolio](https://www.behance.net/ushiwushi) |
| Agustín Avellaneda | Project Manager / Frontend | [Portfolio](https://portfolio.agustin.top) |
| Andrea Laurino | QA manual | [Portfolio](https://andrea-laurino-portfolio-interactive.vercel.app/) |
| Clarisa Gorostidi | QA manual | [LinkedIn](https://www.linkedin.com/in/clarisag/) |
| Angélica Borrero | Diseño UX/UI | [LinkedIn](https://www.linkedin.com/in/ang%C3%A9lica-borrero-b14591186/) |
| Diego Raúl Barrionuevo | Frontend | [GitHub](https://github.com/kalchaqui) |
| Matías N. Acevedo | Frontend · mantenedor actual | [Portfolio](https://porfolio-matias-acevedo.web.app/) |
| Efrén Morales | Backend | [GitHub](https://github.com/fr3nm0) |
| Fabián Carabajal | Backend | [LinkedIn](https://www.linkedin.com/in/fabian1501/) |
| Franco Lacourt | Backend | [GitHub](https://github.com/FrancoLacourt) |
| Juan Pacheco | Backend | [LinkedIn](https://www.linkedin.com/in/juan-daniel-pacheco-perez-8ba292183/) |
| Santiago Figliuolo | Backend | [GitHub](https://github.com/SantiagoFigli) |

**2026 · La retoma.** Matías Nicolás Acevedo retomó el proyecto con agentes de IA, sobre todo Claude. Matías fijó el objetivo; los agentes tomaron las decisiones técnicas y de diseño que están en [STATUS](docs/STATUS.md) y escribieron casi todo el código, los tests y la documentación de esta etapa. Otro agente revisó cada [PR](https://github.com/MatiasNicolasAcevedo/s15-17-t-java-angular/pulls?q=is%3Apr+is%3Aclosed) en una sesión nueva. Se conservó la marca y se rehízo la interfaz; las reservas reales, las opiniones, el panel, los tests y los contenedores son de esta etapa. Qué se encontró al empezar: [auditoría](docs/audits/2026-12-25-closeout.md). Qué cambió: [CHANGELOG](CHANGELOG.md).

## Licencia

Todavía no tiene: el código es de todo el equipo y falta su acuerdo. Hasta entonces se puede leer, no reutilizar.
