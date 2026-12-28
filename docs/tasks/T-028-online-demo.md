# T-028 · Demo online

- Estado: En revisión (PR 17) · Depende de: T-017

## Incluye
- Compilación de demo del front con la API simulada en el navegador, con las mismas reglas que el back, y botón para reiniciar los datos.
- Aviso visible de que es una demo.
- Publicación: el destino lo elige el dueño (en Clonair fue un repositorio aparte con GitHub Pages).

## Criterios
- [x] Todo el recorrido funciona sin servidor
- [x] Los mismos recorridos de punta a punta pasan contra la demo

## Notas y resultado

- `frontend/src/demo/` responde los pedidos en el navegador: mismos permisos, reglas y mensajes. Los espacios y las opiniones salen de los mismos JSON que carga el back; las reservas se inventan alrededor de hoy.
- No entra en el build normal: la demo tiene su propia entrada (`src/demo/main.tsx`).
- Los recorridos de `e2e/tests/` pasan sin cambios de lógica; solo ahora piden direcciones relativas, porque el sitio está en una carpeta.
- Se compararon 129 pedidos iguales contra el back real y la demo, con estado y cuerpo. De ahí salieron dos arreglos (orden de los servicios y opiniones sin comentario). Quedan 17 diferencias, en pedidos mal formados que la app no hace: el código o el texto del error no es idéntico.
- La contraseña de una cuenta nueva se guarda en el navegador resumida con sal (SHA-256), no legible.
- Va a compartir sitio con otras demos, así que lo que guarda en el navegador lleva el nombre de la app y «Empezar de cero» borra solo eso.
- Pasó los 12 recorridos dentro de `/portfolio-demos/woodwork/`, en Chromium y WebKit, con un servidor que imita a GitHub Pages.
- Pendiente: publicarla. El repositorio y Pages son del dueño ([DEMO](../DEMO.md)).
