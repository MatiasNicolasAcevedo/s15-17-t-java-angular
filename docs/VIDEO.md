# Tráiler y recorrido

Los videos se filman solos: un script usa la app real, con su back y los datos de demo, y saca una captura por cuadro. Si cambia una pantalla, se vuelven a filmar. No se guardan en el repositorio.

| Video | Duración | Para qué |
|---|---|---|
| `tour` | 90 s | el [recorrido](specs/demo-journey.md) completo, contado escena por escena |
| `trailer` | 27 s | presentación corta |

Cada uno sale en `horizontal` (1920 × 1080, app de escritorio) y en `vertical` (1080 × 1920, app de celular), con los subtítulos a la vista y también en un `.srt`. En las tarjetas, que ya son texto grande, la narración está solo en el `.srt`.

## Filmar

Hace falta `ffmpeg`. En una terminal, desde la raíz:

```bash
./scripts/e2e.sh --keep
```

En otra, desde `e2e/`:

```bash
node film/film.ts tour horizontal
```

Queda en `e2e/film/salida/`. **Cada toma necesita una base nueva**, porque la reserva de Vera ocupa los lugares: cortá la app y volvé a levantarla entre una y otra. El guion está en `e2e/film/films.ts` y la cámara en `e2e/film/stage.ts`.

## Agregar la voz

1. Generá un audio por escena con el texto de «Narración», y guardalo como `e2e/film/voces/<escena>.mp3` (por ejemplo, `02-buscar.mp3`). Pensado para una voz de ElevenLabs en español rioplatense, tranquila; esos archivos tampoco van al repositorio.
2. Volvé a filmar. Cada escena dura lo que su voz, los subtítulos la siguen y el video sale con el audio puesto.

## Guion del recorrido

La duración es la de cada escena sin voz, en horizontal y en vertical.

| Escena | Duración | Qué se ve | Narración |
|---|---|---|---|
| `01-inicio` | 5,3 s / 5,3 s | tarjeta de inicio | Esto es WoodWork: espacios de coworking que se reservan por hora. |
| `02-buscar` | 7,8 s / 7,8 s | elige Córdoba, el jueves y 3 personas, y busca | Vera trabaja por su cuenta, en Córdoba. El jueves necesita un lugar tranquilo para ella y dos colegas. |
| `03-filtrar` | 7,2 s / 7,2 s | marca dos filtros; queda Casa Roble | Pide zona de silencio y patio. La lista muestra solo los espacios con lugar para tres ese día. |
| `04-espacio` | 6,7 s / 7,4 s | ilustraciones, servicios y opiniones | Entra a Casa Roble. Mira cómo es, qué incluye y qué opinan quienes ya fueron. |
| `05-franja` | 6,9 s / 6,9 s | acercamiento a la franja de lugares | Esta es la idea central. Cada barra es media hora. El número dice cuántos lugares quedan. |
| `06-horario` | 6,8 s / 6,8 s | toca 10:00 y 12:00; total de $ 24.000 | Vera toca a qué hora llega y a qué hora se va. El total aparece antes de iniciar sesión. |
| `07-confirmar` | 5,8 s / 5,8 s | «Entrar como Vera» y revisión de la reserva | Ingresa y sigue en el mismo punto. El pago es simulado, y la app lo dice. |
| `08-pase` | 4,5 s / 4,6 s | el pase, con su código | Listo. Recibe un pase con código, dirección y horario. |
| `09-mis-reservas` | 9,2 s / 10,3 s | lista de reservas y una opinión publicada | En Mis reservas ve las próximas y puede cancelarlas. De las que ya pasaron, deja su opinión. |
| `10-panel` | 7,6 s / 9,7 s | la administración abre el Panel en ese jueves | Quien administra ve la ocupación de cada espacio en el día. |
| `11-gestion` | 7,9 s / 7,9 s | busca el código y abre el formulario del espacio | Encuentra la reserva de Vera por su nombre o por su código. También agrega, edita y oculta espacios. |
| `12-por-dentro` | 7,7 s / 7,7 s | tarjeta | Las reglas las cuida el servidor. Si dos personas piden el último lugar a la vez, lo recibe una sola. |
| `13-cierre` | 6,3 s / 6,3 s | tarjeta final | Empezó como proyecto de equipo en No Country, en 2024. El código está en GitHub. |

## Guion del tráiler

| Escena | Duración | Qué se ve | Texto |
|---|---|---|---|
| `t1-pregunta` | 2,2 s | tarjeta: «¿Dónde trabajás este jueves?» | — |
| `t2-buscar` | 5,1 s | búsqueda y resultados | Buscá por ciudad, día y personas. |
| `t3-franja` | 5,8 s | franja de lugares y horario elegido | Mirá cuántos lugares quedan, media hora por media hora. |
| `t4-reservar` | 5,0 s | ingreso, confirmación y pase | Reservá y recibí tu pase. |
| `t5-panel` | 4,1 s | ocupación del día, después de la tarjeta «Y del otro lado del mostrador» | Quien administra ve la ocupación de todo el día. |
| `t6-cierre` | 3,9 s | tarjeta final | — |
