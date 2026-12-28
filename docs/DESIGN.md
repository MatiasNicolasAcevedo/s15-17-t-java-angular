# Diseño

La idea: un coworking visto desde arriba. Un espacio no está lleno o vacío, **tiene lugares**, y toda la interfaz lo muestra: planos con sus sillas, una mesa larga con asientos libres y una franja por media hora.

## Color

Los valores están en `frontend/src/index.css` (`@theme`). El verde y la madera vienen de la marca original.

| Token | Para qué |
|---|---|
| `forest-800`, `ink` | fondo de portada y pie; `ink` también es el color del texto |
| `leaf` | **lugar libre** y la acción principal; siempre con texto `ink`, nunca como color de texto sobre blanco |
| `wood-200`, `wood-400` | secciones cálidas y lugares ocupados |
| `wood-700` | lugares tomados en el panel, donde se comparan muchos espacios |
| `forest-700`, `forest-500` | íconos, bordes de controles y texto secundario |
| `forest-200`, `forest-50` | bordes suaves, texto sobre verde y fondo al pasar el puntero |
| `danger` | errores, siempre con texto que los explica |

Solo tema claro. Un color nuevo se agrega acá y en `@theme`; no van valores sueltos en `className`.

## Tipografía

Red Hat Display (títulos, peso 800) y Red Hat Text (el resto), servidas por la app. Se eligieron porque se parecen a las letras del logo. Títulos en `h1` a `h3`; el tamaño se ajusta con clases, el nivel depende del orden de la página.

## Piezas

| Pieza | Archivo en `frontend/src/components/` |
|---|---|
| Botones: uno `primary` por vista; `danger` para lo que no se deshace; el resto `secondary` | `buttonStyles.ts` |
| Campo con etiqueta, ayuda y error | `Field.tsx` (`FieldFrame` y `control` para `select` y otros) |
| Error de una pantalla o formulario | `Notice.tsx` |
| Tarjeta y grilla de espacios, con carga y error | `SpaceCard.tsx`, `SpaceGrid.tsx` |
| Lugares libres por media hora, solo para mirar | `SeatStrip.tsx` |
| La misma franja para elegir horario; dos listas hacen lo mismo con teclado | `../pages/space/SlotPicker.tsx` |
| Foto de un espacio, con hueco si falta | `Picture.tsx` |
| Cancelar, con pregunta en el mismo lugar | `CancelReservation.tsx` |
| Ocupación de un día, espacio por espacio | `../pages/admin/DayBoard.tsx` |
| Elegir fotos para subir | `PhotoPicker.tsx` |
| Promedio y estrellas | `Rating.tsx` |
| Pase de una reserva | `Pass.tsx` |
| Página entera que carga o falló | `PageState.tsx` |
| Ancho y márgenes de cada franja | clase `gutter` |

Íconos: Lucide, desde `react-icons/lu`. Los de cada servicio, en `src/lib/amenities.ts`.

## Ilustraciones

`node tools/draw-spaces.mjs`, desde `frontend/`, dibuja los planos de los 10 espacios de demo (`public/spaces/`) y la mesa de la portada (`src/assets/long-table.svg`). Son propias de este proyecto. El script exige que cada plano tenga tantas sillas como la capacidad del espacio; para cambiar un plano se edita su entrada en `LAYOUTS`, no el SVG.

## Reglas

- 375 y 1280 px primero; nada produce desplazamiento horizontal.
- Controles de 44 px de alto o más; foco `ink` sobre fondos claros y `leaf` sobre los oscuros (lo resuelve `index.css`), y todo se puede hacer con teclado.
- Cada lista tiene estado de carga, vacío y error, con una salida.
- Se respeta `prefers-reduced-motion`.
- Textos cortos, en voseo. El botón dice lo que hace: «Buscar lugar», no «Enviar».
- Nada inventado que parezca real: ni opiniones, ni cifras, ni marcas. Las opiniones del perfil `demo` son de cuentas ficticias y la pantalla lo dice.
