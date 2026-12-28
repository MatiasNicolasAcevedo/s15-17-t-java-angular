import type { Film } from "./stage.ts";

/** A Thursday with other people's reservations, at least three days away. */
function thursday() {
  const date = new Date();
  date.setDate(date.getDate() + 3);
  while (date.getDay() !== 4) date.setDate(date.getDate() + 1);
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((part) => String(part).padStart(2, "0")).join("-");
}

const places = (film: Film) => {
  const { app } = film;
  const button = (name: string | RegExp) => app.getByRole("button", { name }).first();
  return {
    app,
    button,
    heading: (name: string | RegExp) => app.getByRole("heading", { name }).first(),
    bars: app.locator("#reservar .overflow-x-auto button"),
    async menu(name: string) {
      const menu = button("Abrir menú");
      if (await menu.isVisible()) await film.press(menu);
      await film.press(app.getByRole("navigation", { name: "Principal" }).getByText(name, { exact: true }));
    },
  };
};

/** docs/VIDEO.md. The narration is also the subtitles. */
export async function tour(film: Film) {
  film.startOnCard("Tu lugar para trabajar, por hora");
  const { app, button, heading, bars, menu } = places(film);
  const { isPhone } = film.shape;
  const day = thursday();
  let code = "";
  await film.settle(heading("Tu lugar para trabajar"));

  await film.scene("01-inicio", "Esto es WoodWork: espacios de coworking que se reservan por hora.", async () => {
    await film.hold(4);
  });
  await film.scene("02-buscar", "Vera trabaja por su cuenta, en Córdoba. El jueves necesita un lugar tranquilo para ella y dos colegas.", async () => {
    await film.card("");
    await film.pick(app.getByLabel("Ciudad"), "Córdoba");
    await film.fill(app.getByLabel("Día"), day);
    await film.fill(app.getByLabel("Personas"), "3");
    await film.press(button("Buscar lugar"), heading(/con lugar el jueves/));
  });
  await film.scene("03-filtrar", "Pide zona de silencio y patio. La lista muestra solo los espacios con lugar para tres ese día.", async () => {
    if (isPhone) await film.press(button(/^Filtros/));
    await film.press(app.getByLabel("Zona de silencio"));
    await film.press(app.getByLabel("Patio o terraza"));
    await film.hold(0.5);
    await film.scrollTo(heading(/con lugar el jueves/), 0.17);
  });
  await film.scene("04-espacio", "Entra a Casa Roble. Mira cómo es, qué incluye y qué opinan quienes ya fueron.", async () => {
    await film.press(app.getByRole("link", { name: /Casa Roble/ }).first(), app.getByRole("heading", { level: 1, name: "Casa Roble" }), bars.first());
    await film.hold(1.2);
    await film.scrollTo(heading("Qué incluye"), 0.3);
    await film.hold(0.8);
    await film.scrollTo(heading("Lo que dicen quienes fueron"), 0.25, 1.2);
    await film.hold(1.5);
  });
  await film.scene("05-franja", "Y acá está la idea central. Cada barra es media hora, y el número dice cuántos lugares quedan.", async () => {
    await film.scrollTo(heading("Elegí tu horario"), 0.16);
    if (!isPhone) await film.zoom(bars.nth(4), 1.45);
  });
  await film.scene("06-horario", "Vera toca a qué hora llega y a qué hora se va. El total aparece antes de iniciar sesión.", async () => {
    await film.press(bars.nth(4));
    await film.press(bars.nth(8));
    if (!isPhone) await film.zoom(null);
    await film.scrollTo(app.getByRole("link", { name: "Continuar" }), 0.75);
    await film.point(app.getByRole("link", { name: "Continuar" }));
  });
  await film.scene("07-confirmar", "Ingresa y sigue en el mismo punto. El pago es simulado, y la app lo dice.", async () => {
    await film.press(app.getByRole("link", { name: "Continuar" }), button("Entrar como Vera"));
    await film.press(button("Entrar como Vera"), heading("Revisá tu reserva"));
    await film.hold(1.6);
    await film.point(button("Confirmar reserva"));
  });
  await film.scene("08-pase", "Listo: recibe un pase con su código, la dirección y el horario.", async () => {
    await film.press(button("Confirmar reserva"), heading("Listo, tu lugar está reservado"));
    code = new URL(app.url()).pathname.split("/").pop()!;
    await film.scrollTo(heading("Listo, tu lugar está reservado"), 0.18);
    await film.hold(2);
  });
  await film.scene("09-mis-reservas", "En Mis reservas ve las próximas y puede cancelarlas. De las que ya pasaron, deja su opinión.", async () => {
    await menu("Mis reservas");
    await film.settle(heading("Ya fuiste"));
    await film.hold(1);
    const review = app.getByRole("listitem").filter({ hasText: "Contá cómo te fue" }).first().getByRole("link");
    await film.press(review, button("Publicar opinión"));
    await film.press(app.getByText("5 de 5, excelente").locator("xpath=.."));
    await film.type(app.getByLabel(/Contá algo/), "Volvería mañana.");
    await film.press(button("Publicar opinión"), heading("Gracias por tu opinión"));
  });
  await film.scene("10-panel", "Quien administra ve la ocupación de cada espacio en el día.", async () => {
    await menu("Cerrar sesión");
    await film.press(button("Entrar como administración").or(app.getByRole("link", { name: "Ingresar" })).first(), button("Entrar como administración"));
    if (await button("Entrar como administración").isVisible()) await film.press(button("Entrar como administración"));
    await menu("Panel");
    await film.settle(heading("Ocupación por espacio"));
    await film.fill(app.getByLabel("Día", { exact: true }), day);
    await film.scrollTo(heading("Ocupación por espacio"), 0.2);
  });
  await film.scene("11-gestion", "Encuentra la reserva de Vera por su nombre o por su código. También agrega, edita y oculta espacios.", async () => {
    await film.type(app.getByLabel("Buscar por persona, código o espacio"), code.toLowerCase());
    await film.scrollTo(app.getByText(code).first(), 0.5);
    await film.hold(1.2);
    await film.press(app.getByRole("link", { name: "Casa Roble" }).last(), button("Guardar cambios"));
    await film.hold(0.8);
    await film.scrollTo(button("Guardar cambios"), 0.8, 1.4);
  });
  await film.scene("12-por-dentro", "Las reglas las cuida el servidor. Si dos personas piden el último lugar a la vez, lo recibe una sola.", async () => {
    await film.card("Si dos personas piden el último lugar, lo recibe una sola", "Java 21, Spring Boot 4 y PostgreSQL.\nReact 19 y TypeScript. Probado de punta a punta.");
  });
  await film.scene("13-cierre", "Empezó como proyecto de equipo en No Country, en 2024. El código está en GitHub.", async () => {
    await film.card("Código y documentación en GitHub", "Proyecto de equipo de No Country (2024),\nretomado y terminado en 2026.");
  });
}

export async function trailer(film: Film) {
  film.startOnCard("¿Dónde trabajás\neste jueves?");
  const { app, button, heading, bars } = places(film);
  const { isPhone } = film.shape;
  const day = thursday();
  await film.settle(heading("Tu lugar para trabajar"));

  await film.scene("t1-pregunta", "", () => film.hold(2.2));
  await film.scene("t2-buscar", "Buscá por ciudad, día y personas.", async () => {
    await film.card("");
    await film.pick(app.getByLabel("Ciudad"), "Córdoba");
    await film.fill(app.getByLabel("Día"), day);
    await film.fill(app.getByLabel("Personas"), "3");
    await film.press(button("Buscar lugar"), heading(/con lugar el jueves/));
    await film.scrollTo(app.getByRole("link", { name: /Casa Roble/ }).first(), 0.2, 0.7);
  });
  await film.scene("t3-franja", "Mirá cuántos lugares quedan, media hora por media hora.", async () => {
    await film.press(app.getByRole("link", { name: /Casa Roble/ }).first(), app.getByRole("heading", { level: 1, name: "Casa Roble" }), bars.first());
    await film.hold(0.6);
    await film.scrollTo(heading("Elegí tu horario"), 0.16, 0.8);
    if (!isPhone) await film.zoom(bars.nth(4), 1.45, 0.7);
    await film.press(bars.nth(4));
    await film.press(bars.nth(8));
    await film.hold(0.5);
  });
  await film.scene("t4-reservar", "Reservá y recibí tu pase.", async () => {
    if (!isPhone) await film.zoom(null, 1, 0.6);
    await film.press(app.getByRole("link", { name: "Continuar" }), button("Entrar como Vera"));
    await film.press(button("Entrar como Vera"), heading("Revisá tu reserva"));
    await film.press(button("Confirmar reserva"), heading("Listo, tu lugar está reservado"));
    await film.scrollTo(heading("Listo, tu lugar está reservado"), 0.18, 0.6);
    await film.hold(1.2);
  });
  await film.card("Y del otro lado\ndel mostrador");
  await app.evaluate(() => ["woodwork-token", "woodwork-user"].forEach((key) => localStorage.removeItem(key)));
  await film.cut("/login", button("Entrar como administración"));
  await button("Entrar como administración").click();
  await film.settle(app.getByRole("link", { name: "Panel" }).or(button("Abrir menú")));
  await film.cut("/admin", heading("Ocupación por espacio"));
  await app.getByLabel("Día", { exact: true }).fill(day);
  await film.settle(app.getByText(/^El jueves .+ hay \d+ reservas? para/));
  await film.hold(0.9);
  await film.scene("t5-panel", "Quien administra ve la ocupación de todo el día.", async () => {
    await film.card("");
    await film.hold(0.6);
    await film.scrollTo(heading("Ocupación por espacio"), 0.2, 1);
    await film.hold(0.6);
  });
  await film.scene("t6-cierre", "", async () => {
    await film.card("Tu lugar para trabajar, por hora", "Java, Spring Boot, React y PostgreSQL.\nCódigo en GitHub.");
    await film.hold(3.5);
  });
}
