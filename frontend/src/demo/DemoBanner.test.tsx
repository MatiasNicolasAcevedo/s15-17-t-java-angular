import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import DemoBanner from "./DemoBanner";

it("says that nothing is sent, and links the code", () => {
  render(<DemoBanner />);

  expect(screen.getByRole("complementary", { name: "Sobre esta demo" })).toHaveTextContent("no se envía a ningún lado");
  expect(screen.getByRole("button", { name: "Empezar de cero" })).toBeEnabled();
  expect(screen.getByRole("link", { name: "Ver el código" })).toHaveAttribute("href", expect.stringContaining("s15-17-t-java-angular"));
});
