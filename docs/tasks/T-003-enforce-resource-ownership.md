# T-003 · Permisos por dueño y rol, y errores HTTP correctos

- Estado: Lista · Depende de: T-002

## Por qué
Cualquier usuario puede cambiar la contraseña de otro, borrarlo o borrar espacios. Además todo error sale como 403 vacío.

## Incluye
- Rol `USER`/`ADMIN` en `UserEntity`; el registro crea siempre `USER`. Decisión en un ADR 0002.
- Usuarios y reservas: solo lo propio; `ADMIN` puede ver todo, pero una reserva la cancela solo quien la hizo. Escritura de espacios, servicios e imágenes: `ADMIN`.
- Cambiar la contraseña exige la actual.
- `application/problem+json`: 400 con errores por campo, 401, 403, 404, 409 y 500 sin detalles internos.
- Login igual para correo inexistente y contraseña incorrecta (401); registro repetido, 409.
- Nombres con acentos y ñ.

## Criterios
- [ ] Un test por regla, escrito antes del arreglo y con su falla anotada
- [ ] Usuarios, espacios y reservas tienen tests de crear, leer y borrar por HTTP: son la red para cambiar de versión en T-020
- [ ] Ningún endpoint devuelve la contraseña ni entidades de la base
- [ ] Token inválido, vencido o de un usuario borrado: 401

## Notas y resultado

_(las completa quien implementa: PR, decisiones, salida de los tests, pendientes)_
