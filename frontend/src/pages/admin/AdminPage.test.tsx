import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { expect, it } from "vitest";
import { adminRoble, arrival, serveAdmin } from "../../test/admin";
import { logIn } from "../../test/logIn";
import { open } from "../../test/open";
import { API, server } from "../../test/server";

const sauce = { ...adminRoble, id: 2, name: "Sauce", slots: [], hidden: true };
const reservations = [
  arrival,
  { ...arrival, id: 41, code: "ABC234", user: { id: 8, fullName: "Bruno Sosa", email: "bruno@example.com" }, status: "CANCELLED" as const },
];

it("does not exist for a normal account", async () => {
  open("/admin");
  await logIn();

  expect(await screen.findByRole("heading", { name: "Acá no hay ninguna mesa" })).toBeInTheDocument();
  expect(screen.queryByRole("link", { name: "Panel" })).not.toBeInTheDocument();
});

it("shows how the day is", async () => {
  serveAdmin([adminRoble, sauce], reservations);
  open("/admin?date=2026-12-28");
  await logIn();

  // The cancelled one does not count
  expect(
    await screen.findByText(
      "El lunes 28 de diciembre hay 1 reserva para 2 personas. El momento con más gente es a las 9:00, con 2 personas a la vez.",
    ),
  ).toBeInTheDocument();
  expect(
    screen.getByRole("img", { name: "25 % ocupado. El momento más lleno es a las 8:30, con 9 de 12 lugares tomados." }),
  ).toBeInTheDocument();
  const row = within(screen.getByRole("link", { name: "Sauce" }).closest("li")!);
  expect(row.getByText("Oculto")).toBeInTheDocument();
  expect(row.getByText("No abre este día.")).toBeInTheDocument();
  expect(within(screen.getByRole("navigation", { name: "Principal" })).getByRole("link", { name: "Panel" })).toBeInTheDocument();
});

it("counts and marks who booked before the space changed", async () => {
  serveAdmin([{ ...sauce, id: 1, hidden: false, capacity: 1 }], [arrival]);
  open("/admin?date=2026-12-28");
  await logIn();

  expect(await screen.findByText(/^El lunes 28 de diciembre hay 1 reserva para 2 personas\./)).toBeInTheDocument();
  expect(screen.getByText("Hay 1 reserva fuera de su horario. A las 9:00 hay 2 personas y 1 lugar.")).toBeInTheDocument();
});

it("shows today when the address has no real day", async () => {
  serveAdmin([adminRoble]);
  open("/admin?date=foo");
  await logIn();
  expect(await screen.findByText(/no hay reservas\.$/)).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Hoy" })).not.toBeInTheDocument();
});

it("finds a reservation without minding accents", async () => {
  serveAdmin([adminRoble], reservations);
  open("/admin?date=2026-12-28");
  await logIn();
  expect(await screen.findByText("Cancelada")).toBeInTheDocument();

  await userEvent.type(screen.getByLabelText(/^Buscar por persona/), "roble lucia");
  expect(screen.getByRole("heading", { name: "Lucía Ferrer" })).toBeInTheDocument();
  expect(screen.queryByRole("heading", { name: "Bruno Sosa" })).not.toBeInTheDocument();

  await userEvent.type(screen.getByLabelText(/^Buscar por persona/), "zzz");
  expect(screen.getByText("Nada coincide con esa búsqueda.")).toBeInTheDocument();
});

it("changes the day and keeps it in the address", async () => {
  serveAdmin([adminRoble]);
  open("/admin?date=2026-12-31");
  await logIn();
  expect(await screen.findByText("Nadie reservó para este día.")).toBeInTheDocument();

  await userEvent.click(screen.getByRole("button", { name: "Día siguiente" }));

  expect(await screen.findByText("El viernes 1 de enero no hay reservas.")).toBeInTheDocument();
  expect(window.location.search).toBe("?date=2027-01-01");
  await userEvent.click(screen.getByRole("button", { name: "Hoy" }));
  expect(screen.queryByRole("button", { name: "Hoy" })).not.toBeInTheDocument();
});

it("lets you try again when it cannot load", async () => {
  serveAdmin([adminRoble]);
  server.use(http.get(`${API}/admin/workspaces`, () => HttpResponse.error(), { once: true }));
  open("/admin");
  await logIn();
  await userEvent.click(await screen.findByRole("button", { name: "Probar de nuevo" }));

  expect(await screen.findByRole("link", { name: "Casa Roble" })).toBeInTheDocument();
});
