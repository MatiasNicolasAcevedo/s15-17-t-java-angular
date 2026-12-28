# T-032 · El primer clic en «Crear cuenta» se perdía

- Estado: En revisión (PR 18) · Depende de: T-028

## Por qué
Al salir de «Contraseña» aparecía «Repetí la contraseña» antes de llegar a ese campo. El mensaje se borraba al apretar el botón, el botón subía 26 px y el clic caía afuera. Lo encontró la revisión de T-027.

## Criterios
- [x] Completando los campos en orden, el primer clic crea la cuenta, a 1280 y 375 px
- [x] Cambiar la contraseña después de repetirla sigue avisando que no coinciden

## Notas y resultado

- El segundo campo se vuelve a revisar solo si la persona ya pasó por él.
- Dos pruebas, que fallaban antes del cambio: `RegisterPage.test.tsx` y «someone new signs up with the first click», con la app real y con la demo.
