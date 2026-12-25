import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { expect, it } from "vitest";
import { open } from "../../test/open";
import { API, page, roble, server } from "../../test/server";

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

it("sends the filters of the address to the server and changes them", async () => {
  const searches: string[] = [];
  server.use(
    http.get(`${API}/workspaces`, ({ request }) => {
      searches.push(decodeURIComponent(new URL(request.url).search));
      return HttpResponse.json({ ...page([roble]), size: 12, total: 30, page: 1 });
    }),
  );
  open("/espacios?city=C%C3%B3rdoba&amenities=WIFI&page=1");

  expect(await screen.findByText("Página 2 de 3")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Siguiente" })).toHaveAttribute("href", expect.stringContaining("page=2"));
  expect(screen.getByRole("checkbox", { name: "Wifi" })).toBeChecked();
  expect(searches.at(-1)).toContain("amenities=WIFI");

  await userEvent.click(screen.getByRole("checkbox", { name: "Monitores" }));
  await userEvent.selectOptions(screen.getByLabelText("Precio por hora"), "3000");
  await userEvent.type(screen.getByLabelText("Nombre o descripción"), "patio{Enter}");
  expect(screen.getByLabelText("Nombre o descripción")).toHaveFocus();

  // The city stays and the page starts again
  expect(window.location.search).toBe("?city=C%C3%B3rdoba&amenities=WIFI%2CMONITORS&maxPrice=3000&q=patio");
  await waitFor(() => expect(searches.at(-1)).toMatch(/amenities=WIFI,MONITORS&maxPrice=3000&q=patio/));

  await userEvent.click(screen.getByRole("button", { name: "Quitar filtros" }));
  expect(window.location.search).toBe("?city=C%C3%B3rdoba");
  expect(screen.getByLabelText("Nombre o descripción")).toHaveValue("");
  expect(screen.getByLabelText("Nombre o descripción")).toHaveFocus();
});

it("opens a space on the day of the search", async () => {
  open("/espacios?city=C%C3%B3rdoba&date=2026-12-28&people=2");
  await userEvent.click(await screen.findByRole("link", { name: /Casa Roble/ }));

  expect(await screen.findByLabelText("Día")).toHaveValue("2026-12-28");
  expect(await screen.findByLabelText("Llegada")).toBeInTheDocument();
  expect(screen.getByLabelText("Personas")).toHaveDisplayValue("2");
});

it("keeps the focus in the search, which follows the address", async () => {
  open("/espacios?people=2");
  await screen.findByRole("heading", { name: "Casa Roble" });
  const people = screen.getByLabelText("Personas");

  await userEvent.clear(people);
  await userEvent.type(people, "3{Enter}");
  await waitFor(() => expect(window.location.search).toBe("?people=3"));
  expect(people).toHaveFocus();

  window.history.back();
  await waitFor(() => expect(people).toHaveValue(2));
});

it("offers a way out when the address asks for something invalid", async () => {
  server.use(http.get(`${API}/workspaces`, () => HttpResponse.json({ detail: "Revisá los datos ingresados." }, { status: 400 }), { once: true }));
  open("/espacios?people=abc");

  await userEvent.click(await screen.findByRole("link", { name: "Ver todos los espacios" }));

  expect(await screen.findByRole("heading", { name: "Casa Roble" })).toBeInTheDocument();
});
