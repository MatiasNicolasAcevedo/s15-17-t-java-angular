# Deploy

Hay dos imágenes, las mismas que se usan en local: `backend/coworkProject/Dockerfile` (API) y `frontend/Dockerfile` (nginx con la app). El navegador habla solo con nginx, que le pasa `/v1/api` al back. Por eso la imagen del front no lleva ninguna dirección adentro y sirve en cualquier dominio.

Las dos corren sin ser root, traen su chequeo de salud y escuchan en el puerto de `PORT` (8080 si no está).

> Para mostrar el proyecto no hace falta un servidor: la [demo online](demo-repo/README.md) corre entera en el navegador. Esta guía es para levantar la app con su back.

## En un servidor propio

Necesitás Docker con Compose, y un dominio con un proxy que ponga HTTPS (Caddy, nginx o el del hosting).

1. **Cloná** el repo y copiá la configuración:
   ```bash
   cp .env.prod.example .env.prod
   ```
2. **Completá** `.env.prod`: `SITE_URL` con la dirección pública, y los dos secretos.
   ```bash
   openssl rand -hex 24      # DB_PASSWORD
   openssl rand -base64 32   # JWT_SECRET
   ```
   Si falta alguno, el paso siguiente se detiene y dice cuál.
3. **Levantá** todo:
   ```bash
   docker compose --env-file .env.prod -f docker-compose.prod.yml up -d --build --wait
   ```
   Arrancan en orden: base, back (Flyway crea o actualiza las tablas) y front. Termina cuando los tres están sanos.
4. **Apuntá el proxy** a `127.0.0.1:8000` (`SITE_PORT`). Ejemplo con Caddy, que consigue el certificado solo:
   ```
   woodwork.example {
     reverse_proxy 127.0.0.1:8000
   }
   ```
   El proxy tiene que conservar el encabezado `Host`; Caddy lo hace.
5. **Comprobá:** `https://<tu dominio>/v1/api/render/health` responde 200 y el registro funciona.

La base y el back no publican puertos: solo se llega a ellos a través del front.

### La primera cuenta de administración

El registro crea cuentas comunes. Registrate en el sitio y después:

```bash
docker compose --env-file .env.prod -f docker-compose.prod.yml exec db \
  psql -U woodwork -c "UPDATE user_entity SET role = 'ADMIN' WHERE email = 'vos@example.com'"
```

Volvé a ingresar para ver el panel, y cargá ahí los espacios: sin el perfil `demo`, el catálogo empieza vacío.

### Si el sitio es una demo

Descomentá las dos últimas líneas de `.env.prod`. Cargan espacios y cuentas con contraseñas **públicas**, incluida la de administración: nunca con datos reales. Las fechas son relativas al día de la primera carga; para renovarlas hay que borrar la base.

## Variables

| Variable | Imagen | Para qué |
|---|---|---|
| `DB_URL`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` | back | base PostgreSQL 14 o posterior; `DB_URL` es `host:puerto` |
| `JWT_SECRET` | back | firma de las sesiones; cambiarlo cierra todas |
| `CORS_ALLOWED_ORIGINS` | back | dirección pública del sitio, con `https://`; `docker-compose.prod.yml` la toma de `SITE_URL` |
| `SPRING_PROFILES_ACTIVE` | back | `demo` o vacío |
| `API_HOST` | front | `host:puerto` del back en la red interna (`server:8080` si no está) |
| `PORT` | las dos | puerto del contenedor |
| `VITE_API_URL`, `VITE_DEMO_ACCOUNTS` | front, **al construir** | por defecto `/v1/api` y `false` |

El resto está en [SETUP](SETUP.md#variables).

## En un hosting de contenedores

Sirve cualquiera que construya desde un `Dockerfile`: un servicio para `backend/coworkProject`, otro para `frontend` y una base PostgreSQL. Con `API_HOST` el front encuentra al back por la red privada, en HTTP. Si el back solo se puede alcanzar por una dirección pública con HTTPS, construí el front con `VITE_API_URL=https://<back>/v1/api`, agregá ese origen a `connect-src` e `img-src` en `frontend/nginx.conf.template` y poné la dirección del front en `CORS_ALLOWED_ORIGINS`. Ninguna de estas dos formas está probada en un hosting concreto.

## Actualizar

Poné un `TAG` nuevo en `.env.prod` en cada versión (por ejemplo, el commit): así la imagen anterior queda en el servidor.

1. **Copia de la base**, antes de todo:
   ```bash
   docker compose --env-file .env.prod -f docker-compose.prod.yml exec -T db \
     pg_dump -U woodwork -Fc woodwork > copia.dump
   ```
   Comprobá que se lee; tiene que listar las tablas:
   ```bash
   docker compose --env-file .env.prod -f docker-compose.prod.yml exec -T db pg_restore --list < copia.dump
   ```
   Tiene datos de personas: guardala fuera del servidor y no la subas al repositorio (git ignora `*.dump`).
2. `git pull`, `TAG` nuevo y el mismo comando del paso 3.

## Volver atrás

- **Sin migraciones nuevas** en `backend/coworkProject/src/main/resources/db/migration/`: poné el `TAG` anterior y levantá sin reconstruir.
  ```bash
  docker compose --env-file .env.prod -f docker-compose.prod.yml up -d --no-build --wait
  ```
- **Con migraciones nuevas:** además hay que restaurar la copia. Se pierde lo que se cargó después.
  ```bash
  docker compose --env-file .env.prod -f docker-compose.prod.yml stop server
  docker compose --env-file .env.prod -f docker-compose.prod.yml exec -T db \
    dropdb -U woodwork --maintenance-db=postgres --force woodwork
  docker compose --env-file .env.prod -f docker-compose.prod.yml exec -T db \
    createdb -U woodwork --maintenance-db=postgres woodwork
  docker compose --env-file .env.prod -f docker-compose.prod.yml exec -T db \
    pg_restore -U woodwork -d woodwork --single-transaction < copia.dump
  ```
  Se borra la base entera porque restaurar encima deja las tablas de la versión nueva, y la próxima actualización no arranca.
  Después, el comando de arriba con el `TAG` anterior.

## Qué falta para un uso real

El pago es simulado, no hay correos ni límite de intentos de ingreso, y las sesiones duran `JWT_TTL` sin poder cerrarse a distancia. Está anotado en el [Backlog](BACKLOG.md).
