# Repositorio de la demo online

La demo es el front compilado con `npm run build:demo`: archivos estáticos, con la API simulada en el navegador (`frontend/src/demo/`). Sirve cualquier hosting estático gratuito que devuelva `404.html` en las rutas que no conoce.

La propuesta es GitHub Pages desde un repositorio aparte que solo contiene un workflow. Este es un fork, y en Clonair, que está en la misma situación, Pages no se pudo activar en el fork; separarlo del original borraría los PR.

[`publish.yml`](publish.yml) baja `main` de acá, que es público, compila la demo, corre los recorridos en Chromium y la publica. No usa tokens ni secretos, y en un repositorio público los minutos de Actions no se cobran. Corre todos los días, a mano (Actions → Publish demo → Run workflow) y al cambiar el repositorio de la demo. La dirección sale de su nombre: `https://<usuario>.github.io/<repositorio>/`.

## Pasos

1. 👤 Crear un repositorio **público**, que no sea un fork, con un README (por ejemplo, `woodwork-demo`).
2. 👤 En ese repositorio, Settings → Pages → Source → «GitHub Actions». Va antes que el workflow: sin esto, el primer `publish` falla.
3. Copiar `publish.yml` en `.github/workflows/publish.yml` y un README que enlace a este repositorio.
4. Comprobar el sitio a 1280 y 375 px, y recargar la página de un espacio. Desde `e2e/`: `E2E_BASE_URL=https://<usuario>.github.io/<repositorio>/ npm run test:demo`.
5. Enlazarlo en el README de acá.

## Para tener en cuenta

- Un cambio de `main` tarda hasta un día en verse, salvo que se corra a mano.
- GitHub apaga los workflows programados de un repositorio público tras 60 días sin actividad; se vuelven a encender desde Actions. El sitio sigue publicado.
- La copia de `publish.yml` no se actualiza sola: si cambia acá, hay que copiarla.
