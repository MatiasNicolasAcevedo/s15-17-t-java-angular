# T-021 · API de reservas

- Estado: En revisión · Depende de: T-020

Implementa la API de la [spec de reservas](../specs/reservations.md), con su migración. Reemplaza los endpoints viejos `/reservation/*`.

## Criterios
- [x] Los criterios de API de la spec, cada uno con su test

## Notas y resultado

- `verify.sh --server`: 46 tests, 84,9 % de líneas (umbral 80 %). `ReservationTest` cita el número de cada regla de la spec.
- La prueba de concurrencia manda 8 pedidos a la vez por el último lugar y exige un solo 201. Sin el bloqueo de la fila del espacio, falla.
- El reloj de los tests está quieto (`TestClock`): lunes 7 de enero de 2030, 9:10.
- La API vieja sumaba las personas sin límite: pedir 2147483647 con otra reserva hecha respondía 201. Ahora se compara contra los lugares libres.
- `1.5` personas se rechaza; antes se truncaba a 1.
- Un espacio con reservas, aunque estén canceladas, no se puede borrar (409): T-026 necesita poder ocultarlo.
- `V2` borra las reservas de la API vieja: ninguna pantalla las creaba y no cumplían las reglas.
