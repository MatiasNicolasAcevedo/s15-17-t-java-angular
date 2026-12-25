# Protocolo · Revisor

Un PR por sesión, siempre en una **sesión distinta** de la que implementó. No commitees ni mergees: con tu aprobación, mergea quien implementó (`CONTRIBUTING.md` §5).

## 1. Leer
`AGENTS.md`, la tarea, la descripción del PR y el **diff completo** contra su base real (en un PR apilado, la rama de la que depende).

## 2. Verificar vos mismo
- Trabajá sobre el commit publicado: `git fetch origin <rama> && git switch --detach FETCH_HEAD`. Anotá el SHA.
- `./scripts/verify.sh` y los comandos de cada criterio. No hay CI: tu corrida local es el control.
- Si no pudiste correr algo, decilo; no lo des por bueno.

## 3. Revisar, en este orden
1. **Criterios:** uno por uno, con evidencia.
2. **Alcance:** nada de "No incluye"; un PR por tarea; base correcta.
3. **Tests:** ¿fallarían con el código roto? En una falla, comprobá que el test falla sin el arreglo. ¿Hay tests borrados, salteados, aserciones más débiles o umbrales más bajos?
4. **Corrección:** casos borde, nulos, errores.
5. **Seguridad:** permisos por rol y por dueño, entradas sin validar, datos de más en las respuestas, secretos.
6. **Interfaz:** 375 y 1280 px, teclado, nombres accesibles, mensajes de error.
7. **Docs:** tarea, BACKLOG, STATUS, `.example`, README si cambió un paso.

## 4. Veredicto (comentario en el PR)
```markdown
**Veredicto:** APROBADO | CAMBIOS REQUERIDOS | DECIDE EL DUEÑO
Commit: <SHA> · verify.sh: <resultado real>
### Criterios
- ✅/❌ <criterio>: <evidencia>
### Bloqueantes
- `archivo:línea`: problema → corrección sugerida
### Opcionales (máx. 5)
### Fuera de alcance → Backlog
```

- El veredicto vale para ese commit: si después cambia código, hace falta otra pasada sobre lo nuevo.
- Segunda ronda: solo lo pedido y regresiones. Si tampoco queda bien, `DECIDE EL DUEÑO`, con tu recomendación.

## 5. Cierre
Decí el veredicto y quién sigue: el implementador mergea (con el orden, si hay PR apilados) o corrige; con `DECIDE EL DUEÑO`, espera su respuesta.
