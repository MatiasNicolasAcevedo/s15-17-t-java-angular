import { expect, test, type Page } from "@playwright/test";
import { checkScreen, enterAs, goTo } from "../tests/support";

const next = (page: Page) => page.getByRole("heading", { name: "La próxima" });
const none = (page: Page) => page.getByText(/^No tenés reservas por venir/);

test("nothing leaves the browser, and starting again brings everything back", async ({ page, baseURL }) => {
  const outside: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("/v1/api") || !request.url().startsWith(new URL(baseURL!).origin)) outside.push(request.url());
  });

  await page.goto("./reservas");
  await enterAs(page, "Vera");
  await expect(next(page)).toBeVisible();
  await page.getByRole("button", { name: /^Cancelar/ }).first().click();
  await page.getByRole("button", { name: "Sí, cancelar" }).click();
  await expect(none(page)).toBeVisible();
  await page.reload();
  await expect(none(page)).toBeVisible();

  // The address, and this storage, are shared with the demos of other projects
  await page.evaluate(() => localStorage.setItem("token", "from another site"));
  await page.getByRole("button", { name: "Empezar de cero" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Tu lugar para trabajar, por hora");
  expect(await page.evaluate(() => localStorage.getItem("token"))).toBe("from another site");
  await checkScreen(page);
  await goTo(page, "Ingresar");
  await enterAs(page, "Vera");
  await goTo(page, "Mis reservas");
  await expect(next(page)).toBeVisible();
  expect(outside).toEqual([]);
});

test("an address of a space opens directly", async ({ page }) => {
  await page.goto("./espacios/3");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const cover = page.getByRole("main").getByRole("img").first();
  await expect.poll(() => cover.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
});
