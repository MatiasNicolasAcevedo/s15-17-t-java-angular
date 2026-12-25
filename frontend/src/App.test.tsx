import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { beforeEach, describe, expect, it } from "vitest";
import { session } from "./services/session";
import { open } from "./test/open";
import { API, roble, server } from "./test/server";

const logIn = async (password = "Secreta1!") => {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText("Email"), "vera@example.com");
  await user.type(screen.getByLabelText("Contraseña"), password);
  await user.click(screen.getByRole("button", { name: "Ingresar" }));
};

describe("session", () => {
  beforeEach(() => window.history.replaceState(null, "", "/"));

  it("logs in against the configured API and shows who is in", async () => {
    let body: unknown;
    server.use(
      http.post(`${API}/auth/login`, async ({ request }) => {
        body = await request.json();
        return HttpResponse.json({ token: "good", id_user: 7 });
      }),
    );
    open("/login");

    await logIn();

    expect(await screen.findByText("Vera Paz")).toBeInTheDocument();
    expect(window.location.pathname).toBe("/espacios");
    expect(body).toEqual({ email: "vera@example.com", password: "Secreta1!" });
  });

  it("goes back to the page that asked for the session", async () => {
    server.use(http.get(`${API}/workspaces/3`, () => HttpResponse.json({ ...roble, id: 3 })));
    open("/reservation/3");
    expect(window.location.pathname).toBe("/login");

    await logIn();

    expect(await screen.findByText("Mesas largas y un patio.")).toBeInTheDocument();
    expect(window.location.pathname).toBe("/reservation/3");
  });

  it("explains a rejected login and stays there", async () => {
    server.use(http.post(`${API}/auth/login`, () => HttpResponse.json({ detail: "El email o la contraseña no son correctos." }, { status: 401 })));
    open("/login");

    await logIn();

    expect(await screen.findByText(/no son correctos/)).toBeInTheDocument();
    expect(window.location.pathname).toBe("/login");
    expect(session.read()).toBeNull();
  });

  it("says when the server cannot be reached", async () => {
    server.use(http.post(`${API}/auth/login`, () => HttpResponse.error()));
    open("/login");

    await logIn();

    expect(await screen.findByText(/No pudimos conectar con el servidor/)).toBeInTheDocument();
  });

  it("closes an expired session and asks to log in", async () => {
    session.save({ token: "old", userId: "7" });
    server.use(http.get(`${API}/workspaces`, () => new HttpResponse(null, { status: 401 })));

    open("/editProfile/7");

    expect(await screen.findByRole("button", { name: "Ingresar" })).toBeInTheDocument();
    expect(session.read()).toBeNull();
  });

  it("logs out", async () => {
    session.save({ token: "good", userId: "7" });
    open("/editProfile/7");
    await screen.findByRole("link", { name: "Vera Paz" });

    await userEvent.click(screen.getByRole("button", { name: "Cerrar sesión" }));

    expect(window.location.pathname).toBe("/login");
    expect(session.read()).toBeNull();
  });
});

describe("frame", () => {
  it("says when a page does not exist and offers a way out", () => {
    open("/dashboard");

    expect(screen.getByRole("heading", { level: 1, name: "Acá no hay ninguna mesa" })).toBeInTheDocument();
    expect(document.title).toBe("Página no encontrada · WoodWork");
    expect(screen.getByRole("link", { name: "Ver los espacios" })).toHaveAttribute("href", "/espacios");
  });

  it("opens the menu and closes it when following a link", async () => {
    open("/terminos");
    await userEvent.click(screen.getByRole("button", { name: "Abrir menú" }));
    expect(screen.getByRole("button", { name: "Cerrar menú" })).toHaveAttribute("aria-expanded", "true");

    await userEvent.click(screen.getByRole("link", { name: "Espacios" }));

    expect(screen.getByRole("button", { name: "Abrir menú" })).toHaveAttribute("aria-expanded", "false");
    expect(await screen.findByRole("heading", { name: "Casa Roble" })).toBeInTheDocument();
  });
});
