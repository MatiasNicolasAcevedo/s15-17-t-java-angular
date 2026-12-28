# T-033 · Cerrar sesión no arrastra la página anterior

- Estado: En revisión (PR 20) · Depende de: T-029

## Por qué
Si Vera cerraba sesión desde un pase, la app guardaba esa dirección para volver. Quien ingresaba después, por ejemplo la administración, caía ahí y veía «Acá no hay ninguna mesa». Apareció al filmar el recorrido (T-030).

## Criterios
- [x] Después de cerrar sesión, la cuenta siguiente entra a Espacios
- [x] Si la sesión vence, se vuelve al mismo punto, como antes

## Notas y resultado

- «Cerrar sesión» lleva a Ingresar sin recordar la página, desde cualquier pantalla. Antes, en las públicas se quedaba donde estaba.
- Dos pruebas, que fallaban antes del cambio: en `App.test.tsx` y «after Vera logs out, another account does not land on her pass».
