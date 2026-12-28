import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { expect, it } from "vitest";
import { open } from "../../test/open";
import { API, roble, server } from "../../test/server";

const address = "/espacios/1?date=2026-12-28&people=2";
const slot = async (time: string) => {
  const label = await screen.findByText(time, { selector: "span" });
  return label.closest("button")!;
};

it("tells what the space is like", async () => {
  open(address);

  expect(await screen.findByRole("heading", { name: "Casa Roble", level: 1 })).toBeInTheDocument();
  expect(screen.getByText("Calle 100, Córdoba")).toBeInTheDocument();
  expect(screen.getByText("Abre todos los días, de 8:00 a 10:00")).toBeInTheDocument();
  expect(screen.getByText("Bicicletero")).toBeInTheDocument();
});

it("chooses the time on the strip and keeps it in the address", async () => {
  open(address);

  await userEvent.click(await slot("8:00"));
  expect(screen.getByLabelText("Llegada")).toHaveDisplayValue("8:00");
  expect(screen.getByLabelText("Salida")).toHaveDisplayValue("9:00");
  expect(screen.getByText(/6\.400/)).toBeInTheDocument();

  await userEvent.click(await slot("9:00"));
  expect(screen.getByLabelText("Salida")).toHaveDisplayValue("9:30");
  expect(window.location.search).toBe("?date=2026-12-28&people=2&from=08%3A00&to=09%3A30");
  expect(screen.getByRole("link", { name: "Continuar" })).toHaveAttribute(
    "href",
    "/espacios/1/reservar?date=2026-12-28&people=2&from=08%3A00&to=09%3A30",
  );
});

it("chooses the time with the lists, only where there is room", async () => {
  open("/espacios/1?date=2026-12-28&people=5");

  const from = await screen.findByLabelText("Llegada");
  // 8:30 has 3 seats: that leaves 9:00 to 10:00
  expect(within(from).getAllByRole("option").map((option) => option.textContent)).toEqual(["Elegí", "9:00"]);
  await userEvent.selectOptions(from, "9:00");
  expect(screen.getByLabelText("Salida")).toHaveDisplayValue("10:00");
});

it("drops the time when more people do not fit, and says so", async () => {
  open(`${address}&from=08:00&to=09:00`);
  expect(await screen.findByRole("link", { name: "Continuar" })).toBeInTheDocument();

  await userEvent.selectOptions(screen.getByLabelText("Personas"), "4");

  expect(await screen.findByRole("alert")).toHaveTextContent("Ese horario no tiene lugar para 4 personas.");
  expect(screen.queryByRole("link", { name: "Continuar" })).not.toBeInTheDocument();
});

it("offers the next day when it is closed", async () => {
  server.use(
    http.get(`${API}/workspaces/1/availability`, ({ request }) =>
      new URL(request.url).searchParams.get("date") === "2026-12-28"
        ? HttpResponse.json([])
        : HttpResponse.json([
            { start: "08:00:00", end: "08:30:00", freeSeats: 12 },
            { start: "08:30:00", end: "09:00:00", freeSeats: 12 },
          ]),
    ),
  );
  open(address);

  expect(await screen.findByText("El lunes 28 de diciembre está cerrado.")).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "Ver el martes 29 de diciembre" }));

  expect(await screen.findByLabelText("Llegada")).toBeInTheDocument();
  expect(screen.getByLabelText("Día")).toHaveValue("2026-12-29");
});

it("explains a day that the server refuses, and lets you retry", async () => {
  server.use(
    http.get(`${API}/workspaces/1/availability`, () => HttpResponse.json({ detail: "Esa fecha no es válida." }, { status: 400 }), { once: true }),
  );
  open(address);
  expect(await screen.findByRole("alert")).toHaveTextContent("Esa fecha no es válida.");

  await userEvent.click(screen.getByRole("button", { name: "Probar de nuevo" }));
  expect(await screen.findByLabelText("Llegada")).toBeInTheDocument();
});

it("shows the not found page for a space that does not exist", async () => {
  server.use(http.get(`${API}/workspaces/99`, () => HttpResponse.json({ detail: "No existe." }, { status: 404 })));
  open("/espacios/99");
  expect(await screen.findByRole("heading", { name: "Acá no hay ninguna mesa" })).toBeInTheDocument();
});

it("does not book a hidden space", async () => {
  server.use(http.get(`${API}/workspaces/1`, () => HttpResponse.json({ ...roble, hidden: true })));
  open(address);
  expect(await screen.findByText(/^Este espacio ya no recibe reservas/)).toBeInTheDocument();
  expect(screen.queryByRole("heading", { name: "Elegí tu horario" })).not.toBeInTheDocument();
});
