import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { expect, it } from "vitest";
import { open } from "../../test/open";
import { API, roble, server } from "../../test/server";

const section = async () => within((await screen.findByRole("heading", { name: "Lo que dicen quienes fueron" })).closest("section")!);

it("shows the average and each review", async () => {
  open("/espacios/1");
  const reviews = await section();

  expect(await reviews.findByText("Muy tranquilo.")).toBeInTheDocument();
  // 01:30 UTC is still the day before in Córdoba
  expect(reviews.getByText("Lucía F., 10 de diciembre de 2026")).toBeInTheDocument();
  expect(reviews.getByRole("img", { name: "4 de 5" })).toBeInTheDocument();
  expect(reviews.getByText("4,5")).toBeInTheDocument();
});

it("says that nobody has written yet, and asks nothing to the server", async () => {
  server.use(http.get(`${API}/workspaces/1`, () => HttpResponse.json({ ...roble, rating: null, reviews: 0 })));
  server.use(http.get(`${API}/workspaces/1/reviews`, () => HttpResponse.error()));
  open("/espacios/1");
  const reviews = await section();

  expect(reviews.getByText("Sin opiniones todavía")).toBeInTheDocument();
  expect(reviews.getByText(/Solo puede opinar quien reservó y fue/)).toBeInTheDocument();
  expect(reviews.queryByRole("alert")).not.toBeInTheDocument();
});

it("lets you try again when they cannot load", async () => {
  server.use(http.get(`${API}/workspaces/1/reviews`, () => HttpResponse.error(), { once: true }));
  open("/espacios/1");
  await userEvent.click(await (await section()).findByRole("button", { name: "Probar de nuevo" }));

  expect(await screen.findByText("Muy tranquilo.")).toBeInTheDocument();
});
