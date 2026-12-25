# T-023 · Diseño nuevo: base visual, inicio, ingreso y registro

- Estado: En revisión · Depende de: T-013

## Por qué
La interfaz actual son bloques de color con texto genérico. Es lo primero que ve quien abre el portfolio.

## Incluye
- Paleta, tipografía, espacios y componentes base sobre la marca WoodWork (logo, verdes y madera), en `docs/DESIGN.md`.
- Inicio con el buscador como protagonista, espacios destacados reales y cómo funciona; barra, menú de celular y pie con el equipo original.
- Ingreso y registro, con acceso directo a las cuentas de demo solo en modo demo.
- Registro: si se cambia la contraseña después de repetirla, avisar en «repetir» (hoy el botón se deshabilita sin decir por qué).
- Términos: quitar los textos sin completar («[Tu país/estado]», «[Correo electrónico de contacto]»).
- Página no encontrada. Título propio en cada pantalla.
- Imágenes con licencia registrada; quitar las que no la tienen.
- Ilustraciones propias de los 10 espacios de demo en `frontend/public/spaces/`, con los nombres que ya usa `demo/workspaces.json`.

## Criterios
- [x] Capturas a 375 y 1280 px en el PR
- [x] Navegable con teclado y axe sin fallas críticas ni serias
- [x] Sin contenido inventado que parezca real

## Notas y resultado

PR 10.

- La idea visual: el coworking visto desde arriba, con lugares libres en verde. Reglas y piezas en [DESIGN](../DESIGN.md).
- Los planos y la mesa de la portada se dibujan con `frontend/tools/draw-spaces.mjs`: son propios, y cada plano tiene tantas sillas como la capacidad del espacio. Se quitaron las fotos sin licencia registrada, los retratos del equipo (quedan nombre, rol y enlace), las opiniones inventadas, el contacto y «recuperar contraseña».
- Los destacados y la franja de «cómo funciona» salen de la API: no hay un ejemplo inventado.
- Registrarse deja la sesión abierta y sigue a la página que la pidió. Antes mandaba a ingresar de nuevo.
- `/espacios` es pública y ya busca por ciudad, día y personas; el resto de los filtros es de T-024.
- `VITE_DEMO_ACCOUNTS=true` muestra las cuentas de demo en el ingreso. `dev.sh` y compose lo activan.
- Falla encontrada al probar en el navegador, de T-020: el 401 de una sesión vencida salía sin encabezados CORS, así que la app decía «no pudimos conectar» en vez de cerrar la sesión. Corregida con su test.
- El detalle, el pago y el perfil siguen con la interfaz vieja hasta T-024 y T-025.
- De la revisión de EcoPay: la API ya no acepta cuerpos en YAML, que llegaban con springdoc y son muy lentos de leer. Un formulario ilegible responde 400 en vez de 500.
