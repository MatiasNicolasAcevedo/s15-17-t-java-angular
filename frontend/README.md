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
| Demo online: desarrollo · build | `npm run dev:demo` · `npm run build:demo` → `dist-demo/` |
| Previsualizar build | `npm run preview` |
| Tests · uno solo · con cobertura | `npm test` · `npx vitest run src/App.test.tsx` · `npm run test:coverage` |
| Gate | `../scripts/verify.sh --client` |
| Imagen | desde la raíz: `docker compose --profile app build client` |

El `Dockerfile` es el mismo para local y producción; nginx se configura en `nginx.conf.template`: [docs/DEPLOY.md](../docs/DEPLOY.md).

## Estructura

```
src/
  App.tsx            rutas
  main.tsx           punto de entrada
  pages/             una carpeta por pantalla, con su test
  components/        piezas compartidas (docs/DESIGN.md)
  auth/              sesión: AuthProvider, useAuth y rutas protegidas
  services/          llamadas a la API
  demo/              API simulada de la demo online; no entra en el build normal
  lib/               datos remotos, fechas, precios y servicios de cada espacio
  test/              API simulada y ayudas para los tests
  types/             tipos compartidos
  assets/            logo e imagen de portada
tools/               dibuja las ilustraciones
public/spaces/       planos de los espacios de demo
```

Para agentes: [AGENTS.md](AGENTS.md).
