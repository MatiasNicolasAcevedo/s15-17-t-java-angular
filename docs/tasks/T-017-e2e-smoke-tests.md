# T-017 · Punta a punta y accesibilidad

- Estado: En revisión (PR 15) · Depende de: T-026, T-031

## Incluye
- Playwright a 375 y 1280 px con el recorrido completo contra el back real, y axe en cada pantalla.
- `./scripts/e2e.sh`, que levanta y apaga lo que necesita.

## Criterios
- [x] El recorrido entero pasa dos veces seguidas en una base limpia
- [x] axe sin fallas críticas ni serias

## Notas y resultado

- El recorrido usa solo la interfaz, para que las mismas pruebas sirvan para la demo online (T-028).
- `e2e.sh` compila y corre los artefactos reales (jar y build del front) con puertos y base propios, sin tocar los datos de desarrollo.
- 8 de 8 en Chromium, dos veces seguidas con base limpia, y 8 de 8 en Firefox y en WebKit.
- axe no encontró fallas de ninguna gravedad en las pantallas recorridas.
- De la revisión de T-026: una ciudad larga sin espacios ya no desborda la página pública ni Explorar, y «0 %» no se parte en el panel.
- Sin probar: Safari en un dispositivo real y lector de pantalla.
