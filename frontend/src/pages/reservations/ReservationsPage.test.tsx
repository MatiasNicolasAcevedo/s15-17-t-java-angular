import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { beforeEach, expect, it } from "vitest";
import { logIn } from "../../test/logIn";
import { open } from "../../test/open";
import { API, booking, server } from "../../test/server";
import type { Reservation } from "../../types/Space";

const later: Reservation = { ...booking, id: 41, code: "LATER2", startTime: "2027-01-04T09:00:00", endTime: "2027-01-04T10:00:00" };
const past: Reservation = { ...booking, id: 42, code: "PAST22", startTime: "2026-11-30T09:00:00", endTime: "2026-11-30T10:00:00", cancellable: false };

/** Vera's reservations, that the server cancels. */
const serve = (mine: Reservation[]) =>
  server.use(
    http.get(`${API}/reservations/mine`, () => HttpResponse.json(mine)),
    http.delete(`${API}/reservations/:id`, ({ params }) => {
      mine = mine.map((one) => (one.id === Number(params.id) ? { ...one, status: "CANCELLED", cancellable: false } : one));
      return new HttpResponse(null, { status: 204 });
    }),
  );

beforeEach(() => localStorage.clear());

it("puts the next one first and separates the rest", async () => {
  serve([later, booking, past]);
  open("/reservas");
  await logIn();

  expect(await screen.findByRole("article", { name: "Pase K7M2QX" })).toBeInTheDocument();
  const group = (name: string) => within(screen.getByRole("heading", { name }).closest("section")!);
  expect(group("Después").getByRole("link")).toHaveAttribute("href", "/reservas/LATER2");
  expect(group("Ya fuiste").getByRole("link")).toHaveAttribute("href", "/reservas/PAST22");
  expect(screen.queryByRole("heading", { name: "Canceladas" })).not.toBeInTheDocument();
});

it("asks before cancelling, and then says it", async () => {
  serve([booking]);
  open("/reservas");
  await logIn();

  await userEvent.click(await screen.findByRole("button", { name: "Cancelar esta reserva" }));
  expect(screen.getByText(/¿Cancelás tu reserva/)).toHaveFocus();
  await userEvent.click(screen.getByRole("button", { name: "No, la mantengo" }));
  expect(screen.getByRole("button", { name: "Cancelar esta reserva" })).toHaveFocus();

  await userEvent.click(screen.getByRole("button", { name: "Cancelar esta reserva" }));
  await userEvent.click(screen.getByRole("button", { name: "Sí, cancelar" }));

  expect(await screen.findByText("Cancelaste la reserva. Sus lugares ya están libres.")).toHaveFocus();
  expect(screen.getByRole("heading", { name: "Canceladas" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Buscar lugar" })).toHaveAttribute("href", "/espacios");
});

it("explains why it could not cancel", async () => {
  serve([booking]);
  server.use(
    http.delete(`${API}/reservations/40`, () => HttpResponse.json({ detail: "La reserva ya empezó y no se puede cancelar." }, { status: 409 })),
  );
  open("/reservas/K7M2QX");
  await logIn();
  await userEvent.click(await screen.findByRole("button", { name: "Cancelar esta reserva" }));
  await userEvent.click(screen.getByRole("button", { name: "Sí, cancelar" }));

  expect(await screen.findByRole("alert")).toHaveTextContent("ya empezó");
  expect(screen.getByRole("button", { name: "Sí, cancelar" })).toBeEnabled();
  expect(screen.getByText(/¿Cancelás tu reserva/)).toHaveFocus();
});

it("cancels from the pass", async () => {
  serve([booking]);
  open("/reservas/K7M2QX");
  await logIn();
  await userEvent.click(await screen.findByRole("button", { name: "Cancelar esta reserva" }));
  await userEvent.click(screen.getByRole("button", { name: "Sí, cancelar" }));

  expect(await screen.findByRole("heading", { name: "Cancelaste tu reserva" })).toHaveFocus();
  expect(screen.getByText("Pase cancelado")).toBeInTheDocument();
  expect(screen.queryByRole("link", { name: "Agregar al calendario" })).not.toBeInTheDocument();
});

it("lets you try again when they cannot load", async () => {
  server.use(http.get(`${API}/reservations/mine`, () => HttpResponse.error(), { once: true }));
  open("/reservas");
  await logIn();
  await userEvent.click(await screen.findByRole("button", { name: "Probar de nuevo" }));

  expect(await screen.findByRole("article", { name: "Pase K7M2QX" })).toBeInTheDocument();
});
