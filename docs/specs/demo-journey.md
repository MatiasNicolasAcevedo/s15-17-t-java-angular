# Spec · Recorrido de la demo

- Fecha: 2026-12-25 · Autor: agente, sobre el pedido del dueño de «un recorrido agradable que tenga sentido y lleve a un lugar»

## Historia

Vera trabaja por su cuenta en Córdoba y el jueves necesita un lugar tranquilo para ella y dos colegas. En unos dos minutos pasa de «no sé dónde trabajar» a tener la reserva hecha. Después, quien administra WoodWork ve esa misma reserva en su panel.

## Pasos

| # | Pantalla | Qué hace la persona | Qué demuestra |
|---|---|---|---|
| 1 | Inicio `/` | elige ciudad, día y cantidad de personas | propuesta clara, sin iniciar sesión |
| 2 | Explorar `/espacios` | filtra por servicios y precio; la búsqueda queda en la dirección | búsqueda real en el servidor |
| 3 | Espacio `/espacios/:id` | mira fotos, servicios, horario y opiniones; ve qué horas tienen lugar | disponibilidad real por media hora |
| 4 | Reserva | elige horario, ve el total y confirma; si no inició sesión, ingresa y vuelve al mismo punto | reglas de negocio y sesión |
| 5 | Confirmación | recibe un pase con código, dirección y horario | cierre del recorrido |
| 6 | Mis reservas `/reservas` | ve la próxima, cancela otra y opina sobre una pasada | ciclo completo |
| 7 | Panel `/admin` | la cuenta de administración ve la ocupación del día, encuentra la reserva de Vera y edita un espacio | roles y gestión |

La disponibilidad por lugares es la idea propia de la app: un espacio no está «ocupado» o «libre», tiene **asientos** libres en cada media hora. La interfaz la muestra como una franja horaria y es lo que se recuerda del proyecto.

## Datos de demo

- 10 espacios ficticios en Córdoba, Villa María, Rosario y Buenos Aires, con ilustraciones propias, para no hacer pasar un lugar ficticio por uno real.
- Cuentas: `vera@woodwork.local` (persona con reservas pasadas y futuras) y `admin@woodwork.local`, con la contraseña `Demo1234!`. Se crean solo con el perfil `demo`.
- Las fechas son relativas al día en que se cargan, para que la demo no envejezca.

## Reglas para toda la app

- Todo funciona a 375 y 1280 px, con teclado, y cumple WCAG 2 AA en axe.
- Cada lista tiene estado de carga, vacío y error, con una salida.
- Nada finge ser real: el pago dice que es simulado; no hay puntajes al azar, opiniones inventadas ni botones sin función. Las opiniones de la demo son de cuentas ficticias, y la pantalla lo dice.
- Textos en español rioplatense, claros y cortos.

## Fuera de alcance

Pagos reales, correos, mapas, chat, varias sedes por dueño.
