# Demo online

La demo es el front solo, con la API simulada en el navegador (`frontend/src/demo/`). Son archivos estáticos: no necesita servidor, base ni secretos.

| Qué | Valor |
|---|---|
| Compilar, desde `frontend/` | `npm ci && npm run build:demo` → `frontend/dist-demo/` |
| Carpeta del sitio | variable `DEMO_BASE`, con barra a los dos lados (por defecto `/demo/`); también para las pruebas |
| Probar ese build, desde `e2e/` | `npm ci && npm run test:demo` (o `./scripts/e2e.sh --demo`, que hace todo) |
| Probar un sitio publicado, desde `e2e/` | `E2E_BASE_URL=https://…/woodwork/ npm run test:demo` |
| Node | `.nvmrc` |

## Dónde se publica

Este repositorio es un fork, y en Clonair, que está en la misma situación, GitHub Pages no se pudo activar en el fork. Por eso va en un repositorio aparte, `portfolio-demos`, junto con las demos de EcoPay y Aware Gaming: `https://matiasnicolasacevedo.github.io/portfolio-demos/woodwork/`. Lo crea el dueño; el workflow que compila las tres vive ahí.

## Para tener en cuenta

- **Rutas:** `build:demo` deja una copia de `index.html` por pantalla principal y un `404.html`. GitHub Pages usa solo el `404.html` de la **raíz** del sitio: el de la raíz tiene que mostrar el de cada carpeta para que se pueda recargar, por ejemplo, `/espacios/3`.
- **Almacenamiento:** los sitios de `matiasnicolasacevedo.github.io` comparten `localStorage`. Toda clave empieza con `woodwork-`, y nada llama a `localStorage.clear()`.
- **Fechas:** los datos son relativos al día de la primera visita y se renuevan a la semana.
- **Reglas:** si cambia una regla o un mensaje del back, cambia también en `frontend/src/demo/`.
