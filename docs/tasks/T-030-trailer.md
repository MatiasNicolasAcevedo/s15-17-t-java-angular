# T-030 · Tráiler y recorrido con voz

- Estado: En revisión (PR 21) · Depende de: T-028

## Incluye
- Guion y grabación del [recorrido](../specs/demo-journey.md) con la app real, en horizontal y vertical.
- Recorrido narrado con voz de ElevenLabs y tráiler corto.

## Criterios
- [x] Lo que se ve es la app funcionando, sin pantallas inventadas
- [x] Con subtítulos

## Notas y resultado

- PR 21. Guion, y cómo filmar y sumar la voz: [VIDEO](../VIDEO.md). El script (`e2e/film/`) usa la app con su back y saca una captura por cuadro.
- Filmados: recorrido (90 s) y tráiler (27 s), en horizontal y vertical, sin audio. No van al repositorio: se adjuntan a la versión.
- **Falta la voz:** depende de una cuenta de ElevenLabs, que es del dueño. El camino está probado con tonos de prueba: la escena toma la duración del audio y suena en su lugar.
