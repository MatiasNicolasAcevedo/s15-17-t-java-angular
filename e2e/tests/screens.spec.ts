import { expect, test } from "@playwright/test";
import { checkScreen, enterAs, goTo } from "./support";

/** What the journey does not go through. */
test("the public pages are accessible and fit", async ({ page }) => {
  const pages = [
    ["./register", "Creá tu cuenta"],
    ["./terminos", /^Términos/],
    ["./no-existe", "Acá no hay ninguna mesa"],
    ["./espacios?people=400", "No hay lugares para esa búsqueda"],
  ] as const;
  for (const [address, title] of pages) {
    await page.goto(address);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
    await checkScreen(page);
  }
});

test("someone new signs up with the first click", async ({ page }, { project }) => {
  await page.goto("./register");
  await page.getByLabel("Nombre y apellido").fill("Ana Paz");
  await page.getByLabel("Email").fill(`ana-${project.name}@example.com`);
  // Key by key and in order, like a person: a message that comes or goes moves the button
  await page.getByLabel("Contraseña", { exact: true }).pressSequentially("Secreta1!");
  await page.getByLabel("Repetí la contraseña").pressSequentially("Secreta1!");
  await expect(page.getByText("Repetí la contraseña.")).toHaveCount(0);
  await page.getByRole("button", { name: "Crear cuenta" }).click();
  await expect(page).toHaveURL(/\/espacios$/);
});

test("a normal account has a profile and no panel", async ({ page }) => {
  await page.goto("./perfil");
  await enterAs(page, "Vera");
  await expect(page.getByRole("heading", { name: "Tu perfil" })).toBeVisible();
  await checkScreen(page);

  await page.goto("./admin");
  await expect(page.getByRole("heading", { name: "Acá no hay ninguna mesa" })).toBeVisible();
});

test("the administrator adds a space, hides it and deletes it", async ({ page }) => {
  await page.goto("./admin/espacios/nuevo");
  await enterAs(page, "administración");
  await page.getByRole("button", { name: "Agregar espacio" }).click();
  await expect(page.getByText("Ingresá el nombre.")).toBeVisible();
  await expect(page.getByLabel("Nombre")).toBeFocused();
  await checkScreen(page);

  await page.getByLabel("Nombre").fill("Galpón Ceibo");
  await page.getByLabel("Ciudad").fill("Rosario");
  await page.getByLabel("Dirección").fill("Mitre 1200");
  await page.getByLabel("Descripción").fill("Un galpón luminoso.");
  await page.getByLabel(/^Precio/).fill("2800");
  await page.getByLabel("Lugares").fill("10");
  await page.getByRole("button", { name: "Agregar espacio" }).click();
  await expect(page.getByText(/^Espacio agregado/)).toBeFocused();

  await page.getByLabel("Agregar fotos").setInputFiles("tests/photo.png");
  await expect(page.getByAltText("Foto 1")).toBeVisible();
  await expect.poll(() => page.getByAltText("Foto 1").evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);

  await page.getByRole("button", { name: "Ocultar espacio" }).click();
  await expect(page.getByText(/^Está oculto/)).toBeVisible();
  await page.goto("./espacios?q=ceibo");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("No hay lugares para esa búsqueda");

  await goTo(page, "Panel");
  await page.getByRole("link", { name: "Galpón Ceibo" }).click();
  await page.getByRole("button", { name: "Borrar espacio" }).click();
  await checkScreen(page);
  await page.getByRole("button", { name: "Sí, borrar" }).click();
  await expect(page.getByText("Borraste Galpón Ceibo.")).toBeVisible();
  // Once the list is there
  await expect(page.getByRole("link", { name: "Casa Roble" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Galpón Ceibo" })).toHaveCount(0);
});

test("after Vera logs out, another account does not land on her pass", async ({ page }) => {
  await page.goto("./login");
  await enterAs(page, "Vera");
  await goTo(page, "Mis reservas");
  await page.getByRole("article").first().waitFor();
  const code = await page.getByText(/^[0-9A-Z]{6}$/).first().innerText();
  await page.goto(`./reservas/${code}`);
  await expect(page.getByRole("article", { name: `Pase ${code}` })).toBeVisible();

  await goTo(page, "Cerrar sesión");
  await enterAs(page, "administración");

  await expect(page).toHaveURL(/\/espacios$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/^\d+ espacios$/);
});
