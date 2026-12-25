# T-003 · Permisos por dueño y rol, y errores HTTP correctos

- Estado: En revisión · Depende de: T-002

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
- [x] Un test por regla, escrito antes del arreglo y con su falla anotada
- [x] Usuarios, espacios y reservas tienen tests de crear, leer y borrar por HTTP: son la red para cambiar de versión en T-020
- [x] Ningún endpoint devuelve la contraseña ni entidades de la base
- [x] Token inválido, vencido o de un usuario borrado: 401

## Notas y resultado

- Decisión y alternativas en el [ADR 0002](../adr/0002-authorization-model.md).
- Antes del arreglo, los 6 tests de `OwnershipTest` fallaban: con la cuenta de otra persona se obtenía 200, 201 o 204 donde ahora hay 403, y la contraseña se cambiaba sin pedir la actual.
- `verify.sh`: back con 35 tests y 81,7 % de líneas (el umbral pasa de 35 a 80 %); front con 11 tests.
- Aparecieron al escribir los tests y se arreglaron acá: borrar un servicio borraba los espacios que lo ofrecían (`cascade = ALL`), y el token llevaba el correo, así que una cuenta nueva con un correo reutilizado heredaba las sesiones de la borrada. Las sesiones anteriores a este cambio dejan de valer.
- Las listas vacías responden 200 con `[]` en lugar de 204, y las altas, 201.
- `scripts/create-admin.sh` crea la cuenta `ADMIN` local. `dev.sh` avisa si los puertos están ocupados: antes daba por buena la app de una corrida anterior.
- Pendiente: el correo único se controla en la app; en una base que ya existía, Hibernate no agrega la restricción. Va con Flyway en T-020. La validación de los datos de un espacio es de T-022.
