import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { expect, it } from "vitest";
import { open } from "../../test/open";
import { API, server, vera } from "../../test/server";

const PASSWORD = "Secreta1!";

const fill = async () => {
  await userEvent.type(screen.getByLabelText("Nombre y apellido"), "Vera Paz");
  await userEvent.type(screen.getByLabelText("Email"), vera.email);
  await userEvent.type(screen.getByLabelText("Contraseña"), PASSWORD);
  await userEvent.type(screen.getByLabelText("Repetí la contraseña"), PASSWORD);
};
const submit = () => userEvent.click(screen.getByRole("button", { name: "Crear cuenta" }));

it("creates the account and goes on to the page that asked for it, already in", async () => {
  let body: unknown;
  server.use(
    http.post(`${API}/auth/register`, async ({ request }) => {
      body = await request.json();
      return HttpResponse.json({ id: 7, token: "good" }, { status: 201 });
    }),
  );
  open("/perfil");
  await userEvent.click(screen.getByRole("link", { name: "Registrate" }));

  await fill();
  await submit();

  expect(await screen.findByRole("link", { name: "Vera Paz" })).toBeInTheDocument();
  expect(window.location.pathname).toBe("/perfil");
  expect(body).toEqual({ fullName: "Vera Paz", email: vera.email, password: PASSWORD });
});

it("says which fields are missing", async () => {
  open("/register");
  await submit();

  expect(await screen.findByText("Ingresá tu nombre.")).toBeInTheDocument();
  expect(screen.getByLabelText("Email")).toBeInvalid();
  expect(screen.getByLabelText("Repetí la contraseña")).toHaveAccessibleDescription("Repetí la contraseña.");
});

it("does not complain about the second password before its turn", async () => {
  open("/register");
  await userEvent.type(screen.getByLabelText("Contraseña"), PASSWORD);
  await userEvent.tab();

  expect(await screen.findByLabelText("Repetí la contraseña")).toHaveFocus();
  await userEvent.type(screen.getByLabelText("Repetí la contraseña"), "S");
  expect(screen.getByLabelText("Repetí la contraseña")).toBeValid();
});

it("warns when the password changes after repeating it", async () => {
  open("/register");
  await fill();

  await userEvent.type(screen.getByLabelText("Contraseña"), "2");
  await userEvent.tab();

  expect(await screen.findByText("Las contraseñas no coinciden.")).toBeInTheDocument();
});

it("puts the errors of the server where they belong", async () => {
  server.use(
    http.post(
      `${API}/auth/register`,
      () => HttpResponse.json({ detail: "Revisá los datos.", errors: { fullName: "Solo letras." } }, { status: 400 }),
      { once: true },
    ),
    http.post(`${API}/auth/register`, () => HttpResponse.json({ detail: "Ya hay una cuenta con ese email." }, { status: 409 })),
  );
  open("/register");
  await fill();

  await submit();
  await waitFor(() => expect(screen.getByLabelText("Nombre y apellido")).toHaveAccessibleDescription("Solo letras."));

  await submit();
  expect(await screen.findByRole("alert")).toHaveTextContent("Ya hay una cuenta con ese email.");
});
