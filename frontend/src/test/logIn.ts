import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

/** Fills the login page that a protected address leads to. */
export const logIn = async () => {
  await userEvent.type(await screen.findByLabelText("Email"), "vera@example.com");
  await userEvent.type(screen.getByLabelText("Contraseña"), "Clave123!");
  await userEvent.click(screen.getByRole("button", { name: "Ingresar" }));
};
