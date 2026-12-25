# Protocolo · Implementador

Una tarea = una rama = un PR. Respuestas cortas; no pegues logs largos.

## 1. Orientarte
Leé `AGENTS.md`, `docs/STATUS.md` y `docs/BACKLOG.md`. Mirá `git status --short`, `git log --oneline -10` y los PR abiertos. Si retomás una tarea, sus Notas dicen dónde quedó: seguí en la misma rama y PR.

## 2. Elegir
1. PR con cambios pedidos → atendelo en su rama.
2. PR aprobado sobre su último commit → mergealo.
3. Si no, la primera tarea de la cola con sus dependencias mergeadas y sin PR.

## 3. Rama
```bash
git fetch origin && git switch -c <tipo>/T-NNN-slug origin/main
```
Línea de base: `./scripts/verify.sh`. Si falla por algo que STATUS no explica, resolvé eso primero.

## 4. Implementar
- Leé la tarea y lo que enlaza. Nada de lockfiles, `target/`, `node_modules/`, `dist/` ni `docs/archive/`.
- **Falla: primero el test que la reproduce**; anotá su salida.
- Entre pasos corré solo el test afectado; al final, `./scripts/verify.sh`.
- Cambios visibles: miralos en el navegador a 375 y 1280 px, y guardá capturas para el PR.
- Commits atómicos `tipo(alcance): descripción` + `Refs: T-NNN`.

## 5. Cerrar
- En la tarea: marcá cada criterio con su evidencia y completá Notas. Si algo no se pudo comprobar, dejalo sin marcar y decí por qué.
- `BACKLOG.md`: tu tarea a «En revisión», y a «Hecho» las que ya se mergearon. `STATUS.md`: salud y próximo paso.
- PR con el template y el resultado **real** de `verify.sh`. Pedí la revisión en una sesión nueva; no revises tu propio PR.

## 6. Merge
Squash, con la revisión aprobada sobre el último commit y `verify.sh` en verde en local, o solo con las fallas que STATUS ya explica y ninguna nueva. Si cambiaste código después de la aprobación, pedí otra pasada. Después, seguí con la próxima tarea.

## 7. Cuando algo se traba
- Decisión del dueño → preguntá **una vez**, con opciones y tu recomendación, anotala en STATUS y seguí con otra tarea.
- Dos intentos fallidos → anotá qué probaste en Notas y seguí con otra.
- Sesión larga → Notas (hecho, pendiente, próximo comando), commit y push antes de compactar.
