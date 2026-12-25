# WoodWork · front (`frontend/`)

SPA de WoodWork: React 19, TypeScript, Vite 8, Tailwind 4 y React Router 8. Volver al [README raíz](../README.md).

## Configurar

Desde `frontend/` (Node 24: `nvm install` en la raíz lee `.nvmrc`):

```bash
cp .env.example .env
```

```bash
npm ci
```

Resultado esperado: `added N packages`. `VITE_API_URL` apunta al back local.

## Correr

```bash
npm run dev
```

Resultado esperado: `Local: http://localhost:5173/`; la home de WoodWork carga. Para la API local, levantá el back ([README del back](../backend/coworkProject/README.md)).

## Comandos

| Qué | Comando (desde `frontend/`) |
|---|---|
| Dev con hot reload | `npm run dev` |
| Lint (0 warnings permitidos) | `npm run lint` |
| Build (typecheck + bundle) | `npm run build` → `dist/` |
| Previsualizar build | `npm run preview` |
| Tests · uno solo · con cobertura | `npm test` · `npx vitest run src/App.test.tsx` · `npm run test:coverage` |
| Gate | `../scripts/verify.sh --client` |
| Imagen local | desde la raíz: `docker compose --profile app build client` (usa `Dockerfile.dev` + `nginx.dev.conf`) |

`netlify.toml` y `vercel.json` son la configuración de deploy original (SPA fallback).

## Estructura

```
src/
  App.tsx            rutas
  main.tsx           punto de entrada
  pages/             una carpeta por ruta (envuelven las views)
  views/             pantallas con sus subcomponentes
  components/        NavBar, Footer, formularios compartidos
  auth/              sesión: AuthProvider, useAuth y rutas protegidas
  services/          llamadas a la API (http.ts, users.ts, workspaces.ts)
  test/              API simulada para los tests
  services/*API.ts   datos estáticos (FAQ, reviews, slides)
  types/Types.ts     tipos compartidos
  assets/            imágenes
```

Para agentes: [AGENTS.md](AGENTS.md).
