# T-013 · Front actualizado, con tests y conectado al back local

- Estado: Lista · Depende de: —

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
- [ ] `./scripts/verify.sh --client` en verde, con tests
- [ ] `npm audit` sin avisos altos ni críticos
- [ ] Con `./scripts/dev.sh`, ingresar desde la app usa el back local

## Notas y resultado

_(las completa quien implementa: PR, decisiones, salida de los tests, pendientes)_
