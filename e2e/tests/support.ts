import AxeBuilder from "@axe-core/playwright";
import { expect, type Page } from "@playwright/test";

/** Nothing sticks out of the screen, and axe finds nothing, not even minor. */
export async function checkScreen(page: Page) {
  await expect(page.locator('[class*="animate-pulse"]')).toHaveCount(0);
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map(({ target }) => target.join(" ")).join(", ")}`)).toEqual([]);
  const extra = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(extra, "horizontal scroll").toBe(0);
}

export async function enterAs(page: Page, who: "Vera" | "administración") {
  await page.getByRole("button", { name: `Entrar como ${who}` }).click();
  await expect(page).not.toHaveURL(/\/login$/);
}

/** On a phone the links are behind a button. */
export async function goTo(page: Page, name: string) {
  const menu = page.getByRole("button", { name: "Abrir menú" });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole("navigation", { name: "Principal" }).getByText(name, { exact: true }).click();
}

/** The first Thursday after the two weeks that the demo fills with people: there is always room. */
export function quietThursday() {
  const date = new Date();
  date.setDate(date.getDate() + 15);
  while (date.getDay() !== 4) date.setDate(date.getDate() + 1);
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((part) => String(part).padStart(2, "0")).join("-");
}
