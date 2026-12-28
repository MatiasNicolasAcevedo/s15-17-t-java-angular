# Estrategia de testing

Estrategia y convenciones. El estado y las cifras están en [STATUS](STATUS.md).

## 1. Pirámide y herramientas

| Capa | Herramienta | Para qué |
|---|---|---|
| Back · unitarios | JUnit 5 (del BOM de Boot), AssertJ, Mockito con mesura | reglas de negocio en `service/impl` (capacidad, horarios, precio, validaciones) |
| Back · web | `@WebMvcTest` + `spring-security-test` | validación, códigos HTTP, formato de error, acceso con/sin token |
| Back · JPA | `@DataJpaTest` + Testcontainers | solo queries propias (`ReservationRepository.findByWorkspaceAndEndTimeAfterAndStartTimeBefore`) |
| Back · integración | `@SpringBootTest` + **Testcontainers PostgreSQL** | flujos completos (registro → login → endpoint protegido) contra la misma DB que prod. Sin H2: [ADR 0001](adr/0001-testcontainers-postgres.md) |
| Back · cobertura | **JaCoCo** (`jacoco-maven-plugin`) con umbral en `verify` | trinquete (sección 5) |
| Front · componentes | **Vitest** + **React Testing Library** + `@testing-library/user-event` | comportamiento visible; consultas por rol/label |
| Front · API | **MSW** | mockear la API con el contrato de springdoc (`/v3/api-docs`) |
| Front · cobertura | Vitest coverage v8 | trinquete |
| E2E | **Playwright** (desktop 1280 + mobile 375) | el recorrido de la demo y las pantallas que no toca, con axe y sin desborde; `scripts/e2e.sh` (sección 6) |

Versiones objetivo (2026-10): JUnit 6.1.x o la del BOM, Testcontainers 2.0.x, JaCoCo 0.8.15, Vitest 5, RTL 16, MSW 3, Playwright 1.63 (la que trae el entorno de la nube).

## 2. Qué testear y qué no

- **Sí:** reglas de negocio, validaciones de DTOs, permisos (dueño/admin), contratos de API (status + cuerpo), estados de UI (cargando, error, vacío), rutas protegidas.
- **No:** getters/setters, código generado (MapStruct, Lombok), el framework (que Spring inyecte un bean), estilos.

## 3. Convenciones

- **Ubicación:** back en `src/test/java/<mismo paquete>`, sufijo `*Test`; los de integración llevan la anotación `@IntegrationTest`. Front junto al archivo: `Componente.test.tsx`.
- **Nombres:** `metodo_condicion_resultado` o frase en inglés (`rejectsReservationOverCapacity`).
- **Estructura:** Arrange / Act / Assert separados por línea en blanco. Datos con builders (`UserEntity.builder()` existe; para el resto, `TestData` en `src/test/.../support/`).
- **Archivos de referencia** ("copiá el estilo de"):

| Tipo | Referencia |
|---|---|
| Integración | `AuthFlowTest.java`, con `support/IntegrationTest.java` |
| Front | `src/pages/register/RegisterPage.test.tsx` (pantalla con API simulada, con `src/test/open.tsx`) y `src/services/http.test.ts` |
| E2E | `e2e/tests/journey.spec.ts`, con `support.ts` |

- **Un solo test:** back `./mvnw test -Dtest=NombreTest` o `-Dtest='NombreTest#metodo'` (desde `backend/coworkProject/`); front `npx vitest run src/ruta/Archivo.test.tsx` o `-t "nombre"` (desde `frontend/`).

- Front: `src/test/logIn.ts` completa el ingreso al que lleva una página privada. jsdom queda en 31.2.0: con 31.3.0 y Vitest 5.1.2, subir un archivo falla.

## 4. Reglas para todas las tareas

1. Los tests van **en el mismo PR** que el cambio.
2. **Bugfix = primero un test que falla** y reproduce el bug; después el fix.
3. **Caracterización antes de refactorizar o migrar:** tests que fijan el comportamiento actual (aunque sea raro) antes de tocarlo.
4. **Prohibido** borrar, deshabilitar (`@Disabled`, `.skip`), debilitar asserts o bajar umbrales. Si un test está mal, se arregla en una tarea con justificación.
5. **Deterministas:** sin depender del orden, la hora (`Clock` inyectado o fechas fijas), la red ni datos compartidos entre tests.

## 5. Cobertura como trinquete

Medir la base, fijar el umbral en ese valor **redondeado hacia abajo** y **no bajarlo nunca**. Cada auditoría lo sube si la cobertura creció. Meta orientativa: ≥ 70–80 % en `service/` y lógica del front.

| Parte | Base | Umbral | Dónde se configura |
|---|---|---|---|
| Back | 96,0 % línea (2026-12-25, sin contar lo que genera Lombok ni MapStruct) | `coverage.minimum` en el `pom.xml` | `jacoco-maven-plugin` |
| Front | 98,6 % línea (2026-12-25) | `thresholds` en `vite.config.ts` | Vitest, v8 |

## 6. Punta a punta

`./scripts/e2e.sh` compila back y front, los levanta con una base nueva y los datos de demo, corre Playwright y borra todo. Usa puertos propios (5433, 8090 y 4173), así que puede convivir con `dev.sh`.

- `journey.spec.ts` hace el [recorrido de la demo](specs/demo-journey.md) y `screens.spec.ts` el resto de las pantallas. Todo pasa por la interfaz, sin llamar a la API: las mismas pruebas corren contra la demo online.
- `./scripts/e2e.sh --demo` corre esos recorridos y los de `e2e/demo/` contra la [demo online](demo-repo/README.md), servida como GitHub Pages: en una carpeta, sin back y sin Docker.
- Cada pantalla pasa por `checkScreen`: axe sin fallas y nada más ancho que la ventana.
- Escribir o depurar una prueba: `./scripts/e2e.sh --keep` levanta la app sin correr nada; en otra terminal, `npx playwright test tests/screens.spec.ts` desde `e2e/`. **Cada corrida completa necesita una base nueva**: el recorrido gasta las dos visitas de Vera que esperan opinión, una por tamaño. Para repetirlo, cortá y volvé a levantar.
- Fallas: captura y trace en `e2e/test-results/`; reporte con `npm run report`. No hay reintentos: una prueba inestable se arregla.
- Otro navegador: `E2E_BROWSER=firefox` o `webkit`. WebKit es el motor de Safari, no Safari: antes de afirmar algo sobre un iPhone, probalo ahí.
- La nube no puede bajar Firefox ni WebKit, pero la imagen oficial los trae. Con la app levantada por `--keep`, desde la raíz: `docker run --rm --init --ipc=host --network host -e E2E_BROWSER=webkit -v "$PWD:/w" -w /w/e2e mcr.microsoft.com/playwright:v1.63.0-noble npx playwright test`.

## 7. Opcional

Mutation testing puntual en auditorías: PIT (`pitest-maven`) sobre `service/impl`, Stryker sobre la lógica del front.
