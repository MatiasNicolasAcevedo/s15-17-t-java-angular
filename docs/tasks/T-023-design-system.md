# T-023 · Diseño nuevo: base visual, inicio, ingreso y registro

- Estado: Lista · Depende de: T-013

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
- [ ] Capturas a 375 y 1280 px en el PR
- [ ] Navegable con teclado y axe sin fallas críticas ni serias
- [ ] Sin contenido inventado que parezca real

## Notas y resultado

_(las completa quien implementa: PR, decisiones, salida de los tests, pendientes)_
