import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { beforeEach, describe, expect, it } from "vitest";
import App from "./App";
import { session } from "./services/session";
import { API, server } from "./test/server";

const open = (path: string) => {
  window.history.pushState(null, "", path);
  return render(<App />);
};

const logIn = async (password = "Secreta1!") => {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText("Email", { selector: "#email" }), "vera@example.com");
  await user.type(screen.getByLabelText("Contraseña"), password);
  await user.click(screen.getByRole("button", { name: "Iniciar Sesión" }));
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
    expect(window.location.pathname).toBe("/dashboard");
    expect(body).toEqual({ email: "vera@example.com", password: "Secreta1!" });
  });

  it("goes back to the page that asked for the session", async () => {
    server.use(http.get(`${API}/workspace/getWorkspaceById/3`, () => new HttpResponse(null, { status: 404 })));
    open("/reservation/3");
    expect(window.location.pathname).toBe("/login");

    await logIn();

    await waitFor(() => expect(window.location.pathname).toBe("/reservation/3"));
  });

  it("explains a rejected login and stays there", async () => {
    server.use(http.post(`${API}/auth/login`, () => new HttpResponse("Incorrect", { status: 401 })));
    open("/login");

    await logIn();

    expect(await screen.findByText(/Revisá tu email y contraseña/)).toBeInTheDocument();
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
    server.use(http.get(`${API}/workspace/listOfWorkspaces`, () => new HttpResponse(null, { status: 401 })));

    open("/dashboard");

    expect(await screen.findByRole("button", { name: "Iniciar Sesión" })).toBeInTheDocument();
    expect(session.read()).toBeNull();
  });

  it("logs out", async () => {
    session.save({ token: "good", userId: "7" });
    open("/dashboard");
    await screen.findByText("Vera Paz");

    await userEvent.click(screen.getByRole("button", { name: "Cerrar sesión" }));

    expect(window.location.pathname).toBe("/login");
    expect(session.read()).toBeNull();
  });
});
