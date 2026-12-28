# Setup detallado

Complementa el [README](../README.md#levantar-el-proyecto-en-local) (no repite el paso a paso).

## Variables

Back: `backend/coworkProject/src/main/resources/env.properties` (copia de `.example`) o variables de entorno (tienen prioridad). Front: `frontend/.env` (Vite, se resuelve en build).

| Nombre | Para qué | Valor local | Obligatoria | Dónde se define en prod |
|---|---|---|---|---|
| `DB_URL` | host:puerto de Postgres | `localhost:5432` (en compose: `db:5432`) | sí (default `localhost:5432`) | variable de entorno |
| `DB_NAME` | base | `woodwork` | sí (default `woodwork`) | variable de entorno |
| `DB_USER` / `DB_PASSWORD` | credenciales | `woodwork` / `woodwork` | sí | gestor de secretos |
| `JWT_SECRET` | firma de las sesiones (base64, 32 bytes o más) | inventado, en el `.example` | sí: sin él no arranca | gestor de secretos; `openssl rand -base64 32` |
| `JWT_TTL` | duración de la sesión | `12h` | no (default `12h`) | variable de entorno |
| `CORS_ALLOWED_ORIGINS` | orígenes del front, separados por coma, sin `*` | `http://localhost:5173` | sí, si el front está en otro origen | variable de entorno |
| `SWAGGER_ENABLED` | documentación en `/swagger-ui` | `true` | no (default `false`) | no definirla |
| `SHOW_SQL` | consultas SQL en el log | `false` | no (default `false`) | no definirla |
| `SPRING_PROFILES_ACTIVE` | con `demo` carga espacios, reservas y cuentas de demo, con contraseñas públicas | `demo` en `dev.sh` y compose; no va en `env.properties` | no | **no definirla con datos reales**; solo en un sitio que sea una demo |
| `VITE_API_URL` | base de la API para el front | `http://localhost:8080/v1/api` (en compose: `/v1/api`) | no (default: el valor local) | nada: la imagen usa `/v1/api` |
| `VITE_DEMO_ACCOUNTS` | con `true`, el ingreso muestra las cuentas de demo y su contraseña | `true` | no (default: no las muestra) | solo en una demo |
| `DEMO_BASE` | carpeta del sitio en la demo online, con barra a los dos lados | `/demo/` | no (default `/demo/`) | el workflow que la publica ([DEMO](DEMO.md)) |
| `PORT` | puerto del back o del front en su contenedor | `8080` | no (default `8080`) | la pone el hosting |
| `API_HOST` | adónde manda nginx los pedidos de `/v1/api` | `server:8080` en compose | no (default `server:8080`) | variable de entorno |

`docker-compose.prod.yml` toma las suyas de `.env.prod` (copia de `.env.prod.example`): [DEPLOY](DEPLOY.md).

Al agregar o renombrar una variable: actualizá el `.example`, esta tabla, el README y `docker-compose.yml` en el mismo PR ([CONTRIBUTING](../CONTRIBUTING.md#configuración)).

## Sin Docker

Necesitás un PostgreSQL propio (14+): creá la base y el usuario y ajustá `DB_URL`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` en `env.properties`. La base tiene que estar vacía: el esquema lo crea Flyway al arrancar.

## Puertos

| Servicio | Puerto | Cómo cambiarlo |
|---|---|---|
| Postgres | 5432 | `DB_PORT=5434 docker compose up -d --wait` y `DB_URL` |
| Back | 8080 | `SERVER_PORT=8081 ./mvnw spring-boot:run` (y `VITE_API_URL`) |
| Front (dev y contenedor) | 5173 | `npm run dev -- --port 5174`; en compose, `ports` de `client` |
| Punta a punta | 5433, 8090 y 4173; con `--demo`, 4174 | constantes de `scripts/e2e.sh` |

## IDE

- **IntelliJ IDEA:** abrir la raíz; importar `backend/coworkProject/pom.xml` como proyecto Maven; SDK 21; habilitar *annotation processing* (Lombok + MapStruct). Run config: `CoworkProjectApplication` (lee `env.properties` del classpath, no hace falta cargar variables).
- **VS Code:** Extension Pack for Java + ESLint + Tailwind CSS IntelliSense.
- Debug del back: `./mvnw spring-boot:run -Dspring-boot.run.jvmArguments="-agentlib:jdwp=transport=dt_socket,server=y,suspend=n,address=5005"` y "Remote JVM Debug" a `localhost:5005`.

## Resetear datos

`docker compose down -v && docker compose up -d --wait` borra la base. Al arrancar con el perfil `demo` (`./scripts/dev.sh` y compose lo activan) se carga de nuevo; si ya estaba cargada, no cambia nada. Las fechas son relativas al día de la carga: para renovarlas, borrá la base.

## Agentes en la nube

`CLAUDE.md` importa `AGENTS.md`; `.aiassistant/` y `.junie/` apuntan al mismo archivo. `.claude/settings.json` permite los comandos seguros y niega el push forzado, el push a `main` y leer la configuración real.

Ajustes del entorno, que **no** se commitean:

| Síntoma | Qué hacer |
|---|---|
| `docker` no responde | iniciar `dockerd` en segundo plano |
| Docker Hub da 429 | `dockerd --registry-mirror=https://mirror.gcr.io` |
| Maven da 429 | `export MVNW_REPOURL=https://maven-central.storage.googleapis.com/maven2` y un mirror de `central` a esa dirección en `~/.m2/settings.xml` |
| `docker build` con `PKIX path building failed` | usar `./scripts/dev.sh`; para probar las imágenes, copiar el repo a una carpeta descartable, agregar ahí el certificado del proxy a la etapa `build` y construir con `--network host`, sin desactivar TLS |
