import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { expect, it } from "vitest";
import { open } from "../../test/open";
import { API, page, server } from "../../test/server";

it("shows what each space offers", async () => {
  open("/espacios");

  const card = (await screen.findByRole("heading", { name: "Casa Roble" })).closest("article")!;
  expect(card).toHaveTextContent("Córdoba, 12 lugares");
  expect(card).toHaveTextContent(/\$\s3\.200 por hora y persona/);
  expect(card).toHaveTextContent("Patio o terraza+1y 1 más");
});

it("explains an empty search", async () => {
  server.use(http.get(`${API}/workspaces`, () => HttpResponse.json(page([]))));
  open("/espacios?people=400");

  expect(await screen.findByRole("heading", { name: "No hay lugares para esa búsqueda" })).toBeInTheDocument();
  expect(screen.getByText(/Probá con otro día/)).toBeInTheDocument();
});

it("lets you try again after a failure", async () => {
  server.use(http.get(`${API}/workspaces`, () => HttpResponse.error(), { once: true }));
  open("/espacios");
  expect(await screen.findByRole("alert")).toHaveTextContent("No pudimos conectar con el servidor");

  await userEvent.click(screen.getByRole("button", { name: "Probar de nuevo" }));

  expect(await screen.findByRole("heading", { name: "Casa Roble" })).toBeInTheDocument();
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});
