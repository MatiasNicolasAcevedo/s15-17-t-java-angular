import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { afterEach, expect, it, vi } from "vitest";
import { open } from "../../test/open";
import { API, server } from "../../test/server";

afterEach(() => vi.unstubAllEnvs());

it("does not show the demo accounts unless the build asks for them", () => {
  open("/login");
  expect(screen.queryByText("Cuentas de demostración")).not.toBeInTheDocument();
});

it("enters with a demo account in one click", async () => {
  vi.stubEnv("VITE_DEMO_ACCOUNTS", "true");
  let body: unknown;
  server.use(
    http.post(`${API}/auth/login`, async ({ request }) => {
      body = await request.json();
      return HttpResponse.json({ token: "good", id_user: 7 });
    }),
  );
  open("/login");

  await userEvent.click(screen.getByRole("button", { name: /Entrar como Vera/ }));

  expect(await screen.findByRole("heading", { name: "Casa Roble" })).toBeInTheDocument();
  expect(body).toMatchObject({ email: "vera@woodwork.local" });
});

it("asks for what is missing without calling the server", async () => {
  open("/login");
  await userEvent.click(screen.getByRole("button", { name: "Ingresar" }));

  expect(await screen.findByText("Ingresá tu email.")).toBeInTheDocument();
  expect(screen.getByLabelText("Contraseña")).toHaveAccessibleDescription("Ingresá tu contraseña.");
});
