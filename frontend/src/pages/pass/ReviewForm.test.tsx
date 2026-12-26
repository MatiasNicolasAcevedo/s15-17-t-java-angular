import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { beforeEach, expect, it } from "vitest";
import { logIn } from "../../test/logIn";
import { open } from "../../test/open";
import { API, booking, server } from "../../test/server";
import type { Reservation } from "../../types/Space";

const visit: Reservation = { ...booking, cancellable: false, reviewable: true };
let sent: unknown;

beforeEach(async () => {
  localStorage.clear();
  sent = undefined;
  let mine = visit;
  server.use(
    http.get(`${API}/reservations/mine`, () => HttpResponse.json([mine])),
    http.post(`${API}/reservations/40/review`, async ({ request }) => {
      sent = await request.json();
      mine = { ...visit, reviewable: false, review: sent as Reservation["review"] };
      return HttpResponse.json(mine, { status: 201 });
    }),
  );
  open("/reservas");
  await logIn();
  await userEvent.click(await screen.findByRole("link", { name: "Casa Roble" }));
});

const publish = () => userEvent.click(screen.getByRole("button", { name: "Publicar opinión" }));

it("publishes the rating and the comment, and thanks", async () => {
  await userEvent.click(await screen.findByRole("radio", { name: "4 de 5, muy bien" }));
  await userEvent.type(screen.getByLabelText(/Contá algo/), "Muy tranquilo.");
  await publish();

  expect(await screen.findByRole("heading", { name: "Gracias por tu opinión" })).toHaveFocus();
  expect(sent).toEqual({ rating: 4, comment: "Muy tranquilo." });
  expect(screen.getByRole("img", { name: "4 de 5" })).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Publicar opinión" })).not.toBeInTheDocument();
});

it("asks for the rating before sending", async () => {
  await screen.findByRole("radio", { name: "5 de 5, excelente" });
  await publish();

  expect(await screen.findByText("Elegí un puntaje.")).toBeInTheDocument();
  expect(sent).toBeUndefined();
});

it("explains why it was not published, and keeps what was written", async () => {
  server.use(http.post(`${API}/reservations/40/review`, () => HttpResponse.json({ detail: "Ya opinaste sobre esta reserva." }, { status: 409 })));
  await userEvent.click(await screen.findByRole("radio", { name: "5 de 5, excelente" }));
  await userEvent.type(screen.getByLabelText(/Contá algo/), "Hola");
  await publish();

  expect(await screen.findByRole("alert")).toHaveTextContent("Ya opinaste sobre esta reserva.");
  expect(screen.getByLabelText(/Contá algo/)).toHaveValue("Hola");
});
