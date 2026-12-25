# T-019 · Plan de cierre para portfolio

- Estado: Hecha (PR 2) · Depende de: —

## Incluye
Auditoría de cierre, recorrido de la demo, spec de reservas, cola nueva y guías para agentes sin repartir tareas entre ejecutores. Solo documentación: no cambia la app.

## Criterios
- [x] Cada hallazgo alto de las dos auditorías tiene una tarea
- [x] Todos los enlaces relativos de los `.md` existen (comprobado con un script)
- [x] `AGENTS.md` alcanza para saber qué tarea sigue y quién mergea

## Notas y resultado
`./scripts/verify.sh`, igual que en `main`: back compila con tests saltados; front compila, lint con 3 avisos (T-013).
