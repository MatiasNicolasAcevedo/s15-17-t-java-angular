import { expect, test } from "@playwright/test";
import { checkScreen, enterAs, goTo, quietThursday } from "./support";

/** docs/specs/demo-journey.md, step by step and only through the screen. */
test("Vera finds a place for three, and the administrator sees her reservation", async ({ page }) => {
  test.setTimeout(120_000);
  const problems: string[] = [];
  page.on("pageerror", (error) => problems.push(error.message));
  const day = quietThursday();
  let code = "";
  let space = "";

  await test.step("1. searches from the home page", async () => {
    await page.goto("./");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Tu lugar para trabajar, por hora");
    await checkScreen(page);
    await page.getByLabel("Ciudad").selectOption("Córdoba");
    await page.getByLabel("Día").fill(day);
    await page.getByLabel("Personas").fill("3");
    await page.getByRole("button", { name: "Buscar lugar" }).click();
  });

  await test.step("2. filters, and the search stays in the address", async () => {
    await expect(page.getByRole("heading", { level: 1 })).toContainText("con lugar el jueves");
    const filters = page.getByRole("button", { name: /^Filtros/ });
    if (await filters.isVisible()) await filters.click();
    await page.getByLabel("Zona de silencio").check();
    await page.getByLabel("Patio o terraza").check();
    await expect(page).toHaveURL(/people=3/);
    await expect(page).toHaveURL(/amenities=QUIET_ZONE%2CPATIO/);
    await page.reload();
    await expect(page.getByRole("heading", { name: "Casa Roble" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "La Viruta" })).toHaveCount(0);
    await checkScreen(page);
    await page.getByRole("link", { name: /Casa Roble/ }).click();
  });

  await test.step("3. sees the space and which hours have room", async () => {
    await expect(page.getByRole("heading", { level: 1, name: "Casa Roble" })).toBeVisible();
    await expect(page.getByText(/^Son de las cuentas ficticias/)).toBeVisible();
    await expect(page.getByLabel("Personas")).toHaveValue("3");
    space = new URL(page.url()).pathname;
    await checkScreen(page);
  });

  await test.step("4. chooses the time, logs in and confirms", async () => {
    await page.getByLabel("Llegada").selectOption("10:00");
    await page.getByLabel("Salida").selectOption("12:30");
    // 3200 × 3 people × 2.5 hours
    await expect(page.getByText(/^\$\s?24\.000$/)).toBeVisible();
    await page.getByRole("link", { name: "Continuar" }).click();
    await expect(page).toHaveURL(/\/login$/);
    await checkScreen(page);
    await enterAs(page, "Vera");
    await expect(page.getByRole("heading", { name: "Revisá tu reserva" })).toBeVisible();
    await expect(page.getByText(/^\$\s?24\.000$/)).toBeVisible();
    await checkScreen(page);
    await page.getByRole("button", { name: "Confirmar reserva" }).click();
  });

  await test.step("5. receives a pass with its code", async () => {
    await expect(page.getByRole("heading", { name: "Listo, tu lugar está reservado" })).toBeFocused();
    code = new URL(page.url()).pathname.split("/").pop()!;
    const pass = page.getByRole("article", { name: `Pase ${code}` });
    await expect(pass).toContainText("Casa Roble");
    await expect(pass).toContainText(/\$\s?24\.000/);
    await checkScreen(page);
  });

  await test.step("and there are three seats less at that time", async () => {
    await page.goto(`${space}?date=${day}&people=10`);
    const arrivals = page.getByLabel("Llegada").getByRole("option");
    await expect(arrivals.filter({ hasText: "13:00" })).toHaveCount(1);
    await expect(arrivals.filter({ hasText: "10:00" })).toHaveCount(0);
  });

  await test.step("6. reviews a past visit", async () => {
    await goTo(page, "Mis reservas");
    await expect(page.getByRole("link", { name: "Casa Roble" }).first()).toBeVisible();
    await checkScreen(page);
    await page.getByRole("listitem").filter({ hasText: "Contá cómo te fue" }).first().getByRole("link").click();
    await page.getByRole("button", { name: "Publicar opinión" }).click();
    await expect(page.getByText("Elegí un puntaje.")).toBeVisible();
    await page.getByText("5 de 5, excelente").locator("xpath=..").click();
    await page.getByLabel(/Contá algo/).fill("Volvería mañana mismo.");
    await checkScreen(page);
    await page.getByRole("button", { name: "Publicar opinión" }).click();
    await expect(page.getByRole("heading", { name: "Gracias por tu opinión" })).toBeFocused();
    await page.getByRole("main").getByRole("link", { name: /^Ver (Casa|Taller)/ }).click();
    await expect(page.getByText("Volvería mañana mismo.").first()).toBeVisible();
    await expect(page.getByText(/^Vera P\.,/).first()).toBeVisible();
  });

  await test.step("7. the administrator finds it and edits the space", async () => {
    await goTo(page, "Cerrar sesión");
    await goTo(page, "Ingresar");
    await enterAs(page, "administración");
    await goTo(page, "Panel");
    await page.getByLabel("Día", { exact: true }).fill(day);
    await expect(page.getByText(/^El jueves .+ hay \d+ reservas? para/)).toBeVisible();
    await page.getByLabel("Buscar por persona, código o espacio").fill(`vera ${code.toLowerCase()}`);
    await expect(page.getByText("vera@woodwork.local")).toHaveCount(1);
    await expect(page.getByText(code)).toBeVisible();
    await checkScreen(page);

    await page.getByRole("link", { name: "Casa Roble" }).click();
    const description = page.getByLabel("Descripción");
    await expect(description).toHaveValue(/limonero/);
    await description.fill(`${await description.inputValue()} Hay enchufes en cada mesa.`);
    await page.getByRole("button", { name: "Guardar cambios" }).click();
    await expect(page.getByText("Cambios guardados.")).toBeFocused();
    await checkScreen(page);
    await page.getByRole("link", { name: "Ver cómo lo ve el público" }).click();
    await expect(page.getByText(/Hay enchufes en cada mesa\.$/)).toBeVisible();
  });

  await test.step("Vera changes her mind and cancels", async () => {
    await goTo(page, "Cerrar sesión");
    await page.goto(`./reservas/${code}`);
    await enterAs(page, "Vera");
    await page.getByRole("button", { name: "Cancelar esta reserva" }).click();
    await checkScreen(page);
    await page.getByRole("button", { name: "Sí, cancelar" }).click();
    await expect(page.getByRole("heading", { name: "Cancelaste tu reserva" })).toBeFocused();
    await expect(page.getByText(/^Esta reserva está cancelada/)).toBeVisible();
  });

  expect(problems).toEqual([]);
});
