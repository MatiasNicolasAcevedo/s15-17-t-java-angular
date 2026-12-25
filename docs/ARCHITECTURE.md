# Arquitectura

Estado al 2026-10-10 (auditoría inicial). Rutas de código relativas a `backend/coworkProject/src/main/java/org/example/coworkproject/` y `frontend/src/`.

## Componentes (local)

```mermaid
flowchart LR
  user([Navegador])
  subgraph compose[docker-compose.yml]
    client["client · nginx :5173→80<br/>build de Vite (profile app)"]
    server["server · Spring Boot :8080<br/>(profile app)"]
    db[("db · postgres:18-alpine :5432<br/>volumen db-data")]
  end
  cloud[(Cloudinary)]
  user --> client
  user -- "fetch, VITE_API_URL" --> server
  server --> db
  server -- "subida de imágenes" --> cloud
```

En desarrollo (`scripts/dev.sh`): solo `db` en contenedor; back con `./mvnw spring-boot:run` y front con `vite` (hot reload).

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
  F->>J: GET /v1/api/workspace/listOfWorkspaces<br/>Authorization: Bearer jwt
  J->>J: valida firma y expiración, carga UserEntity por email
  J->>S: SecurityContext autenticado
  S->>C: permitido (anyRequest().authenticated())
  C->>V: workspaceService.findAll()
  V->>R: findAll()
  R->>D: SELECT ...
  D-->>R: filas
  R-->>V: entidades
  V-->>C: DTOs (MapStruct)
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
  WORKSPACE_ENTITY }o--o{ QUALITIES_ENTITY : "workspaces_qualities"
  USER_ENTITY {
    long id_user PK
    string email UK
    string password "BCrypt"
    string fullName
    string profilePicture
    string role "USER o ADMIN"
  }
  WORKSPACE_ENTITY {
    long id_workspace PK
    string workspaceName
    string address
    decimal pricePerHour
    string description
    int capacity
    string mainImage
    list workspaceImages "ElementCollection"
    set openDays "ElementCollection DayOfWeek"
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
  QUALITIES_ENTITY {
    long id_quality PK
    string QualityName
    boolean isActive
  }
```

El esquema sale de las migraciones de Flyway (`src/main/resources/db/migration`, [ADR 0003](adr/0003-flyway-migrations.md)); Hibernate solo lo comprueba.

## Endpoints principales

Prefijo `/v1/api`. Públicos: `/auth/*`, `/render/health`, Swagger. Contrato completo: `http://localhost:8080/v3/api-docs`.

| Endpoint | Pantalla que lo usa |
|---|---|
| `POST /auth/register` | `/register` (`views/RegisterView`) |
| `POST /auth/login` | `/login` (`views/LoginView`) |
| `GET /user/getUserById/{id}` | todas (carga de usuario en `AuthProvider`) |
| `PUT /user/updateUser/{id}` (multipart) | `/editProfile/:id` — ⚠️ el front manda JSON |
| `PUT /user/changeUserPassword/{id}`, `DELETE /user/deleteUser/{id}`, `GET /user/listOfUsers` | ninguna |
| `GET /workspace/listOfWorkspaces` | `/dashboard`, `/editProfile/:id` |
| `GET /workspace/getWorkspaceById/{id}` | `/reservation/:id` |
| `POST /workspace/createWorkspace`, `PUT /updateWorkspace/{id}`, `DELETE /deleteWorkspace/{id}`, imágenes y qualities | ninguna (solo Swagger/Postman) |
| `GET /workspaces/{id}/availability?date=` (público), `POST /reservations`, `GET /reservations/mine`, `DELETE /reservations/{id}` | ninguna todavía (T-024 y T-025). Reglas: [spec](specs/reservations.md) |
| `GET /admin/reservations?date=` | ninguna todavía (T-026) |
| `/qualities/*` | ninguna |
| `GET /render/health` | health checks (compose, dev.sh) |

## Arquitectura objetivo

- Tests con Testcontainers PostgreSQL, sin H2: [ADR 0001](adr/0001-testcontainers-postgres.md).
