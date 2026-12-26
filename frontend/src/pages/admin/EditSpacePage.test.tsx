import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { expect, it } from "vitest";
import { adminRoble, serveAdmin } from "../../test/admin";
import { logIn } from "../../test/logIn";
import { open } from "../../test/open";
import { API, roble, server } from "../../test/server";
import type { AdminSpace } from "../../types/Admin";

const edit = async (space: AdminSpace = adminRoble) => {
  serveAdmin([space]);
  open("/admin/espacios/1");
  await logIn();
  await screen.findByRole("heading", { name: "Casa Roble", level: 1 });
};

it("adds a space, and explains what the server refuses", async () => {
  serveAdmin([adminRoble]);
  const sent: unknown[] = [];
  server.use(
    http.post(`${API}/workspaces`, async ({ request }) => {
      sent.push(await request.json());
      return sent.length === 1
        ? HttpResponse.json({ detail: "Revisá los datos.", errors: { capacity: "Ingresá cuántos lugares hay.", openDays: "Elegí al menos un día." } }, { status: 400 })
        : HttpResponse.json(roble, { status: 201 });
    }),
  );
  open("/admin/espacios/nuevo");
  await logIn();
  await userEvent.type(await screen.findByLabelText("Nombre"), "Casa Roble");
  await userEvent.type(screen.getByLabelText(/^Precio/), "2800.5");
  await userEvent.click(screen.getByRole("button", { name: "Agregar espacio" }));

  const capacity = screen.getByLabelText("Lugares");
  await waitFor(() => expect(capacity).toHaveAccessibleDescription("Ingresá cuántos lugares hay."));
  expect(capacity).toHaveFocus();
  expect(screen.getByText("Elegí al menos un día.")).toBeInTheDocument();

  await userEvent.type(capacity, "12");
  await userEvent.click(screen.getByLabelText("sábado"));
  await userEvent.click(screen.getByLabelText("Wifi"));
  await userEvent.click(screen.getByRole("button", { name: "Agregar espacio" }));

  expect(await screen.findByText(/^Espacio agregado/)).toHaveFocus();
  expect(window.location.pathname).toBe("/admin/espacios/1");
  expect(sent[0]).toMatchObject({ capacity: null });
  expect(sent[1]).toEqual({
    name: "Casa Roble",
    city: "",
    address: "",
    description: "",
    hourlyPrice: 2800.5,
    capacity: 12,
    openDays: ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"],
    openingTime: "09:00:00",
    closingTime: "18:00:00",
    amenities: ["WIFI"],
  });
});

it("saves the changes", async () => {
  server.use(
    http.put(`${API}/workspaces/1`, async ({ request }) => HttpResponse.json({ ...roble, ...((await request.json()) as object) })),
  );
  await edit();
  const name = screen.getByLabelText("Nombre");
  await userEvent.clear(name);
  await userEvent.type(name, "Casa Nogal");
  await userEvent.click(screen.getByRole("button", { name: "Guardar cambios" }));

  expect(await screen.findByText("Cambios guardados.")).toHaveFocus();
  expect(screen.getByRole("heading", { name: "Casa Nogal", level: 1 })).toBeInTheDocument();
});

it("puts in sight why it could not save", async () => {
  server.use(http.put(`${API}/workspaces/1`, () => HttpResponse.error()));
  await edit();
  await userEvent.click(screen.getByRole("button", { name: "Guardar cambios" }));

  const alert = await screen.findByRole("alert");
  expect(alert).toHaveTextContent("No pudimos conectar con el servidor.");
  expect(alert.parentElement).toHaveFocus();
});

it("hides a space, and says that its reservations stay", async () => {
  server.use(
    http.put(`${API}/admin/workspaces/1/visibility`, async ({ request }) =>
      HttpResponse.json({ ...roble, ...((await request.json()) as object) }),
    ),
  );
  await edit();
  expect(screen.getByText(/^Tiene 2 reservas por venir, que siguen en pie/)).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Borrar espacio" })).not.toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "Ocultar espacio" }));

  expect(await screen.findByText(/^Está oculto/)).toBeInTheDocument();
  expect(screen.getByText(/^Tiene 2 reservas por venir/)).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Volver a ofrecerlo" })).toHaveFocus();
});

it("asks before deleting one that never had reservations", async () => {
  await edit({ ...adminRoble, upcoming: 0, deletable: true });
  server.use(
    http.delete(`${API}/workspaces/1`, () => HttpResponse.json({ detail: "No se puede borrar un espacio que tiene reservas." }, { status: 409 }), {
      once: true,
    }),
    http.delete(`${API}/workspaces/1`, () => new HttpResponse(null, { status: 204 })),
  );
  await userEvent.click(screen.getByRole("button", { name: "Borrar espacio" }));
  expect(screen.getByText(/^¿Borrás/)).toHaveFocus();
  await userEvent.click(screen.getByRole("button", { name: "No, lo mantengo" }));
  expect(screen.getByRole("button", { name: "Borrar espacio" })).toHaveFocus();

  await userEvent.click(screen.getByRole("button", { name: "Borrar espacio" }));
  await userEvent.click(screen.getByRole("button", { name: "Sí, borrar" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("tiene reservas");
  await userEvent.click(screen.getByRole("button", { name: "Sí, borrar" }));

  expect(await screen.findByText("Borraste Casa Roble.")).toHaveFocus();
});

it("changes the cover, takes out pictures and adds others", async () => {
  let images = roble.images;
  const answer = () => HttpResponse.json({ ...roble, images });
  server.use(
    http.put(`${API}/workspaces/1/images`, async ({ request }) => {
      images = ((await request.json()) as { images: string[] }).images;
      return answer();
    }),
    http.post(`${API}/workspaces/1/images`, () => {
      images = [...images, `/spaces/nueva-${images.length}.svg`];
      return answer();
    }),
  );
  await edit();
  const sources = () => screen.getAllByAltText(/^Foto \d$/).map((image) => image.getAttribute("src"));

  await userEvent.click(screen.getByRole("button", { name: "Usar de portada la foto 2" }));
  await waitFor(() => expect(sources()).toEqual(["/spaces/casa-roble-2.svg", "/spaces/casa-roble-1.svg"]));
  await waitFor(() => expect(screen.getByRole("button", { name: "Quitar la foto 2" })).toBeEnabled());
  await userEvent.click(screen.getByRole("button", { name: "Quitar la foto 2" }));
  await waitFor(() => expect(sources()).toEqual(["/spaces/casa-roble-2.svg"]));
  expect(screen.getByRole("heading", { name: "Fotos" })).toHaveFocus();

  const photo = (name: string, size = 1) => new File(["x".repeat(size)], name, { type: "image/png" });
  await waitFor(() => expect(screen.getByLabelText("Agregar fotos")).toBeEnabled());
  await userEvent.upload(screen.getByLabelText("Agregar fotos"), [photo("a.png"), photo("b.png")]);
  await waitFor(() => expect(sources()).toEqual(["/spaces/casa-roble-2.svg", "/spaces/nueva-1.svg", "/spaces/nueva-2.svg"]));

  await waitFor(() => expect(screen.getByLabelText("Agregar fotos")).toBeEnabled());
  await userEvent.upload(screen.getByLabelText("Agregar fotos"), photo("vacia.png", 0));
  expect(await screen.findByRole("alert")).toHaveTextContent("Ese archivo está vacío.");
});

it("shows the not found page for a space that does not exist", async () => {
  serveAdmin([]);
  open("/admin/espacios/1");
  await logIn();
  expect(await screen.findByRole("heading", { name: "Acá no hay ninguna mesa" })).toBeInTheDocument();
});
