# AGENTS.md · front

Solo lo específico del front. Lo general: [AGENTS.md raíz](../AGENTS.md).

- **Dónde correr:** desde `frontend/`, con `npm`. Control: `../scripts/verify.sh --client`.
- **API:** los componentes llaman a funciones de `src/services/`, que usan `request` de `http.ts`. Nunca `fetch` directo. Los errores llegan como `ApiError` (`status` 0: sin conexión; `fields`: errores por campo).
- **Sesión:** `useAuth()` de `src/auth/`. Un 401 con sesión la cierra solo.
- **Rutas:** `src/App.tsx`; las privadas usan `ProtectedRoute`, que recuerda a dónde iba la persona.
- **Estilos:** Tailwind 4 en `className`; se configura en `src/index.css`, no hay `tailwind.config`.
- **Diseño:** colores, piezas y reglas en [DESIGN](../docs/DESIGN.md). Reusá `src/components/`; las pantallas van en `src/pages/`.
- **Datos:** `useRequest(clave, cargar)` da `data`, `error`, `loading` y `reload`, y cancela lo que ya no hace falta.
- **Dirección:** búsqueda, día, personas y horario viven en la URL (`src/lib/params.ts`, `booking.ts`, `slots.ts`): sobreviven al ingreso y a recargar.
- **Imágenes:** `Picture` arma la dirección de una foto subida y muestra un hueco si falta.
- **Horas:** se mandan en hora local del espacio, sin zona. Nunca `toISOString()`.
- **Formularios:** React Hook Form con `Field` (`src/pages/register/RegisterPage.tsx`). Usá `getValues` o `useWatch`, no `watch`: el lint lo rechaza.
- **Tests:** `*.test.tsx` junto al código, con Testing Library y la API simulada con MSW (`src/test/server.ts`). Un pedido sin simular falla y lo avisa en la consola; si la app atrapa ese error, el test puede pasar igual: comprobá siempre lo que se ve. Referencias: `src/pages/register/RegisterPage.test.tsx` y `src/services/http.test.ts`.
