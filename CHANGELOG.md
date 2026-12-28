# Cambios

Formato de [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y [versionado semántico](https://semver.org/lang/es/).

## [Sin publicar]

Va a ser `1.0.0`, la primera versión publicada: [borrador de las notas](docs/releases/v1.0.0.md). Los cambios son respecto del código de 2024.

### Agregado
- Reservas que se guardan: disponibilidad por media hora y por lugar, total calculado en el servidor, pase con código y cancelación.
- Búsqueda por ciudad, día, personas, precio, servicios y texto, que queda en la dirección de la página.
- «Mis reservas» y el perfil: datos y contraseña editables.
- Opiniones, solo de quien ya fue y una por reserva. El puntaje sale de ellas.
- Panel de administración: ocupación del día, búsqueda de reservas, y alta, edición, ocultado y borrado de espacios con sus fotos.
- Datos de demo con fechas relativas al día, dos cuentas e ilustraciones propias.
- Demo que corre entera en el navegador, con la API simulada.
- Tests del back contra PostgreSQL, del front, y de punta a punta con control de accesibilidad.
- Imágenes de producción sin root, `docker-compose.prod.yml` con HTTPS y [guía de deploy](docs/DEPLOY.md) con copia y vuelta atrás.

### Cambiado
- Interfaz nueva para celular y escritorio, sobre la misma marca.
- Los espacios se ven sin iniciar sesión.
- Java 21, Spring Boot 4.2, React 19, Vite 8 y PostgreSQL 18. El esquema de la base lo maneja Flyway.
- Los errores de la API tienen un solo formato y dicen qué campo está mal.

### Corregido
- La capacidad sumaba reservas que no coincidían entre sí, y dos personas a la vez podían pasarse del límite.
- Se podía reservar para cero personas o para un número negativo.
- El registro rechazaba nombres con acentos o ñ.
- El primer clic en «Crear cuenta» se perdía.

### Eliminado
- El pago con datos de tarjeta, el formulario de contacto, «recuperar contraseña», los puntajes al azar y las opiniones inventadas: no hacían nada real.

### Seguridad
- El secreto de las sesiones salió del código. El anterior es público y la app no lo acepta.
- Cada cuenta accede solo a lo suyo; administrar pide su rol.
