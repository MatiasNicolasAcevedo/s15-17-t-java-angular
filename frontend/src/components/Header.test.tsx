import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import { open } from "../test/open";

it("closes the menu with Escape and gives the focus back", async () => {
  open("/terminos");
  await userEvent.click(screen.getByRole("button", { name: "Abrir menú" }));
  await userEvent.tab();

  await userEvent.keyboard("{Escape}");

  expect(screen.getByRole("button", { name: "Abrir menú" })).toHaveFocus();
});
