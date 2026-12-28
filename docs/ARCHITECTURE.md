# Arquitectura

Actualizado el 2026-12-25 (T-025). Rutas de código relativas a `backend/coworkProject/src/main/java/org/example/coworkproject/` y `frontend/src/`.

## Componentes (local)

```mermaid
flowchart LR
  user([Navegador])
  subgraph compose[docker-compose.yml]
    client["client · nginx :5173→8080<br/>build de Vite (profile app)"]
    server["server · Spring Boot :8080<br/>(profile app)"]
    db[("db · PostgreSQL 18 :5432<br/>volumen db-data")]
  end
  user --> client
  client -- "/v1/api" --> server
  server --> db
```

En desarrollo (`scripts/dev.sh`): solo `db` en contenedor; back con `./mvnw spring-boot:run` y front con `vite` (hot reload), que llama al back directo por `VITE_API_URL`. En producción son las mismas imágenes: [DEPLOY](DEPLOY.md).

La demo online (`npm run build:demo`) no tiene back: `src/demo/` reemplaza `fetch` y responde en el navegador, con los mismos espacios y opiniones que carga el perfil `demo`. Los datos quedan en `localStorage` y se renuevan a la semana.

## Flujo de una request

```mermaid
sequenceDiagram
  participant F as Front (services/)
  participant J as JwtFilter
  participant S as SecurityFilterChain
  participant C as Controller
  participant V as Service impl
  participant R as Repository (JPA)
  participant D as PostgreSQL
  F->>J: GET /v1/api/reservations/mine<br/>Authorization: Bearer jwt
  J->>J: valida firma y expiración, carga la cuenta por su id
  J->>S: SecurityContext autenticado
  S->>C: permitido (anyRequest().authenticated())
  C->>V: reservationService.findMine(user)
  V->>R: findByUser(id)
  R->>D: SELECT ...
  D-->>R: filas
  R-->>V: entidades
  V-->>C: DTOs
  C-->>F: 200 JSON
```

Errores: siempre `application/problem+json`, armado en `GlobalExceptionHandler` (o en `ProblemResponses` si corta la seguridad). `detail` está en español y se puede mostrar.

| Código | Cuándo |
|---|---|
| 400 | datos inválidos; `errors` trae un mensaje por campo |
| 401 | sin sesión, token inválido o vencido, cuenta borrada, o login incorrecto |
| 403 | dato de otra persona o acción de `ADMIN` |
| 404 | no existe |
| 409 | el estado actual no lo permite: correo ya registrado, sin lugar, reserva empezada o espacio con reservas |
| 500 | falla interna, sin detalles; la causa queda en el log |

## Autenticación

```mermaid
sequenceDiagram
  participant U as Usuario
  participant F as Front
  participant A as LoginController / RegisterController
  participant M as AuthenticationManager (DaoAuthenticationProvider + BCrypt)
  participant T as JwtService (HS256, 12 h por defecto)
  U->>F: email + password
  F->>A: POST /v1/api/auth/login
  A->>M: authenticate(email, password)
  M-->>A: OK / 401 (igual si el correo no existe)
  A->>T: generateToken(user)
  T-->>A: jwt firmado con JWT_SECRET
  A-->>F: 200 {token, id_user, email, fullName}
  F->>F: localStorage token + idUser
  F->>A: requests con Authorization: Bearer jwt
```

Permisos: roles `USER` y `ADMIN` y dueño de cada dato, en el [ADR 0002](adr/0002-authorization-model.md).

## Modelo de datos

```mermaid
erDiagram
  USER_ENTITY ||--o{ RESERVATION_ENTITY : "reservations"
  WORKSPACE_ENTITY ||--o{ RESERVATION_ENTITY : "reservations"
  USER_ENTITY {
    long id_user PK
    string email UK
    string password "BCrypt"
    string fullName
    string profilePicture
    string role "USER o ADMIN"
  }
  WORKSPACE_ENTITY {
    long id PK
    string name
    string city
    string address
    string description
    decimal hourly_price
    int capacity
    list images "workspace_image, la primera es la portada"
    set openDays "workspace_open_day"
    set amenities "workspace_amenity, valores de Amenity"
    time openingTime
    time closingTime
  }
  RESERVATION_ENTITY {
    long id_reservation PK
    string code UK
    datetime start_time "hora local del espacio"
    datetime end_time
    int number_of_people
    decimal hourly_price "copiado al reservar"
    decimal total
    string status "CONFIRMED o CANCELLED"
    timestamptz created_at
  }
```

El esquema sale de las migraciones de Flyway (`src/main/resources/db/migration`, [ADR 0003](adr/0003-flyway-migrations.md)); Hibernate solo lo comprueba.

## Endpoints principales

Prefijo `/v1/api`. Públicos: `/auth/*`, `GET /workspaces/**`, `/render/health`, Swagger. Contrato completo: `http://localhost:8080/v3/api-docs`.

| Endpoint | Pantalla que lo usa |
|---|---|
| `POST /auth/register` | `/register` (`pages/register`) |
| `POST /auth/login` | `/login` (`pages/login`) |
| `GET /user/getUserById/{id}` | todas (carga de usuario en `AuthProvider`) |
| `PUT /user/updateUser/{id}` (multipart), `PUT /user/changeUserPassword/{id}` | `/perfil` |
| `GET /images/{id}` (público) | fotos subidas de perfiles y espacios; se guardan en la base |
| `DELETE /user/deleteUser/{id}`, `GET /user/listOfUsers` | ninguna |
| `GET /workspaces?city=&q=&amenities=&maxPrice=&date=&people=&page=&size=` | `/` y `/espacios`; cada filtro queda en la dirección |
| `GET /workspaces/cities` | `/` y `/espacios` |
| `GET /workspaces/{id}` | `/espacios/:id` y `/espacios/:id/reservar` |
| `POST /workspaces`, `PUT` y `DELETE /workspaces/{id}`, `POST` y `PUT /workspaces/{id}/images` (`ADMIN`) | `/admin/espacios/nuevo` y `/admin/espacios/:id`; el `PUT` de fotos recibe las que quedan, en orden |
| `GET /workspaces/{id}/availability?date=` (público), `POST /reservations`, `GET /reservations/mine`, `DELETE /reservations/{id}` | franja en `/espacios/:id`, confirmación en `/espacios/:id/reservar` y `/reservas` y `/reservas/:code`. Reglas: [spec](specs/reservations.md) |
| `POST /reservations/{id}/review` | pase de una reserva terminada, `/reservas/:code` |
| `GET /workspaces/{id}/reviews` (público) | `/espacios/:id`; las 20 más recientes |
| `GET /admin/workspaces?date=` (ocupación del día, ocultos incluidos), `GET /admin/reservations?date=` (`ADMIN`) | `/admin` |
| `PUT /admin/workspaces/{id}/visibility` (`ADMIN`) | `/admin/espacios/:id` |
| `GET /render/health` | health checks (compose, dev.sh) |

## Arquitectura objetivo

- Tests con Testcontainers PostgreSQL, sin H2: [ADR 0001](adr/0001-testcontainers-postgres.md).
