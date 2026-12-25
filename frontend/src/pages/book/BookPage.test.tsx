import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { beforeEach, expect, it } from "vitest";
import { open } from "../../test/open";
import { API, server } from "../../test/server";

const address = "/espacios/1/reservar?date=2026-12-28&people=2&from=09:00&to=10:00";

const enter = async () => {
  await userEvent.type(await screen.findByLabelText("Email"), "vera@example.com");
  await userEvent.type(screen.getByLabelText("Contraseña"), "Clave123!");
  await userEvent.click(screen.getByRole("button", { name: "Ingresar" }));
};

beforeEach(() => localStorage.clear());

it("asks to log in, comes back with the same choice and books it", async () => {
  let body: unknown;
  server.use(
    http.post(`${API}/reservations`, async ({ request }) => {
      body = await request.json();
      return HttpResponse.json({ code: "K7M2QX" }, { status: 201 });
    }),
  );
  open(address);
  await enter();

  expect(await screen.findByRole("heading", { name: "Revisá tu reserva" })).toBeInTheDocument();
  expect(screen.getByText("lunes 28 de diciembre")).toBeInTheDocument();
  expect(screen.getByText("9:00 a 10:00 (1 hora)")).toBeInTheDocument();
  expect(screen.getByText(/6\.400/)).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "El pago es simulado" })).toBeInTheDocument();
  expect(screen.queryByRole("textbox")).not.toBeInTheDocument();

  await userEvent.click(screen.getByRole("button", { name: "Confirmar reserva" }));

  expect(await screen.findByRole("heading", { name: "Listo, tu lugar está reservado" })).toHaveFocus();
  expect(screen.getByRole("article", { name: "Pase K7M2QX" })).toHaveTextContent("Calle 100, Córdoba");
  expect(screen.getByRole("link", { name: "Agregar al calendario" })).toHaveAttribute("download", "woodwork-K7M2QX.ics");
  // Local time of the space: the API rejects a zone
  expect(body).toEqual({ workspaceId: 1, startTime: "2026-12-28T09:00", endTime: "2026-12-28T10:00", numberOfPeople: 2 });
});

it("goes back to a fresh strip when someone else took the seats", async () => {
  const problem = "Ya no quedan lugares suficientes en ese horario.";
  server.use(
    http.post(`${API}/reservations`, () => {
      server.use(
        http.get(`${API}/workspaces/1/availability`, () =>
          HttpResponse.json([
            { start: "08:00:00", end: "08:30:00", freeSeats: 12 },
            { start: "08:30:00", end: "09:00:00", freeSeats: 12 },
            { start: "09:00:00", end: "09:30:00", freeSeats: 0 },
            { start: "09:30:00", end: "10:00:00", freeSeats: 0 },
          ]),
        ),
      );
      return HttpResponse.json({ detail: problem }, { status: 409 });
    }),
  );
  open(address);
  await enter();
  await userEvent.click(await screen.findByRole("button", { name: "Confirmar reserva" }));

  expect((await screen.findByText(problem)).parentElement).toHaveFocus();
  // Reloading must not repeat it
  expect((window.history.state as { usr: unknown }).usr).toBeNull();
  const from = await screen.findByLabelText("Llegada");
  expect(screen.queryByRole("option", { name: "9:00" })).not.toBeInTheDocument();

  await userEvent.selectOptions(from, "8:00");
  expect(screen.queryByText(problem)).not.toBeInTheDocument();
});

it("stays on the page when the connection fails", async () => {
  server.use(http.post(`${API}/reservations`, () => HttpResponse.error()));
  open(address);
  await enter();
  await userEvent.click(await screen.findByRole("button", { name: "Confirmar reserva" }));

  expect(await screen.findByRole("alert")).toHaveTextContent("No pudimos conectar con el servidor");
  expect(screen.getByRole("button", { name: "Confirmar reserva" })).toBeEnabled();
});

it("sends an address without a valid time to the space", async () => {
  open("/espacios/1/reservar?date=2026-99-99&from=09:00&to=10:00");
  await enter();
  expect(await screen.findByRole("heading", { name: "Elegí tu horario" })).toBeInTheDocument();
});

it("does not show a pass that is not yours", async () => {
  open("/reservas/OTRO99");
  await enter();
  expect(await screen.findByRole("heading", { name: "Acá no hay ninguna mesa" })).toBeInTheDocument();
});
