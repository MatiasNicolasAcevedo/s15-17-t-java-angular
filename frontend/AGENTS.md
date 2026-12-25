# AGENTS.md · front

Solo lo específico del front. Lo general: [AGENTS.md raíz](../AGENTS.md).

- **Dónde correr:** desde `frontend/`, con `npm`. Control: `../scripts/verify.sh --client`.
- **API:** los componentes llaman a funciones de `src/services/`, que usan `request` de `http.ts`. Nunca `fetch` directo. Los errores llegan como `ApiError` (`status` 0: sin conexión; `fields`: errores por campo).
- **Sesión:** `useAuth()` de `src/auth/`. Un 401 con sesión la cierra solo.
- **Rutas:** `src/App.tsx`; las privadas usan `ProtectedRoute`, que recuerda a dónde iba la persona.
- **Estilos:** Tailwind 4 en `className`; se configura en `src/index.css`, no hay `tailwind.config`.
- **Formularios:** React Hook Form (`src/views/LoginView/LoginForm/LoginForm.tsx`). Usá `getValues` o `useWatch`, no `watch`: el lint lo rechaza.
- **Tests:** `*.test.tsx` junto al código, con Testing Library y la API simulada con MSW (`src/test/server.ts`). Un pedido sin simular hace fallar el test. Referencias: `src/App.test.tsx` y `src/services/http.test.ts`.
