# 0002 · Permisos: dos roles y dueño de los datos

- Estado: Aceptado · Fecha: 2026-12-25 · Tarea: T-003

## Contexto
Cualquier cuenta podía leer, cambiar y borrar datos de otras, y también el catálogo. No había roles.

## Decisión
- Dos roles, `USER` y `ADMIN`. El registro crea siempre `USER`; una cuenta pasa a `ADMIN` solo desde la base (en local, el perfil `demo` crea `admin@woodwork.local`). Una cuenta sin rol, de antes de este cambio, cuenta como `USER`.
- Cada persona ve y cambia lo suyo. `ADMIN` ve usuarios y reservas de todos, pero no cambia una cuenta ajena ni cancela una reserva que no hizo.
- El catálogo (espacios, servicios e imágenes) lo escribe solo `ADMIN`.
- El rol se controla por ruta en `SecurityConfig`; el dueño, con `@PreAuthorize` en el controller si el id viene en la ruta, o en el servicio si hay que leer el dato antes.
- El token lleva el id de la cuenta y nada más. La cuenta y su rol se leen de la base en cada pedido: quitar un rol o borrar una cuenta tiene efecto inmediato.

## Alternativas
- **Rol dentro del token:** ahorra una consulta, pero un cambio de rol tarda en verse lo que dura la sesión.
- **Rol de dueño de espacio:** pide otro recorrido completo y no suma a la demo.
- **404 en lugar de 403 para datos ajenos:** oculta qué ids existen, pero acá son números correlativos y no revelan nada sensible.

## Consecuencias
- Una ruta nueva necesita sesión salvo que se abra en `SecurityConfig`; si escribe en el catálogo, queda para `ADMIN` por el prefijo.
- Cambiar la contraseña no cierra las sesiones ya abiertas, que duran hasta `JWT_TTL`. Está en el Backlog.
