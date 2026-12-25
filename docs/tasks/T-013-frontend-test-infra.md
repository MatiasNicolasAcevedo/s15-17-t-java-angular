# T-013 · Front actualizado, con tests y conectado al back local

- Estado: En revisión · Depende de: —

## Por qué
El front llama siempre a producción, no tiene tests y arrastra dependencias sin uso o con avisos críticos.

## Incluye
- `VITE_API_URL`; un cliente de API en `src/services/` con errores tipados; sesión separada de las llamadas.
- React 19, Vite, React Router y ESLint actuales; Node 24. `createRoot`.
- Quitar `package.json` (la dependencia), NextUI, axios, slick, framer-motion y código muerto, como `cardData.ts`.
- Vitest, Testing Library, MSW y cobertura con umbral.
- Tests de login, sesión vencida y rutas protegidas.

## No incluye
Rediseño (T-023).

## Criterios
- [x] `./scripts/verify.sh --client` en verde, con tests
- [x] `npm audit` sin avisos altos ni críticos
- [x] Con `./scripts/dev.sh`, ingresar desde la app usa el back local

## Notas y resultado

- `verify.sh --client`: lint, build y 11 tests en verde; 59,9 % de líneas, umbral 59 %. `npm audit`: 0 avisos.
- Con `./scripts/dev.sh` y Chromium: abrir `/dashboard` sin sesión lleva a ingresar, y al entrar con la cuenta demo vuelve ahí y muestra el usuario del back local.
- Sin NextUI ya no hace falta Tailwind 3: pasó a 4 en esta tarea.
- TypeScript queda en 6: `typescript-eslint` todavía no acepta 7.
- El lint nuevo rechaza sortear valores al dibujar, así que se quitó el puntaje al azar de las tarjetas. Las opiniones reales son T-031.
- El formulario pedía un carácter especial en el mensaje pero no lo comprobaba: ahora coincide con el back.
- Hasta T-003 el back no responde 401 con una sesión vencida: el front ya lo maneja y tiene test, pero de punta a punta se ve recién ahí.
