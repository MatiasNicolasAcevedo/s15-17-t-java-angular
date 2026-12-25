import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { expect, it } from "vitest";
import { open } from "../../test/open";
import { API, page, roble, server } from "../../test/server";

it("shows real spaces and a real day, without a session", async () => {
  open("/");

  expect(await screen.findByRole("heading", { name: "Casa Roble" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Ver todos (1)" })).toHaveAttribute("href", "/espacios");
  expect(
    await screen.findByRole("img", { name: /de 8:00 a 10:00. El momento con menos lugar es a las 8:30: 3 lugares de 12/ }),
  ).toBeInTheDocument();
});

it("takes the search to the results, and the API gets it", async () => {
  const asked: string[] = [];
  server.use(
    http.get(`${API}/workspaces`, ({ request }) => {
      asked.push(new URL(request.url).search);
      return HttpResponse.json(page([roble]));
    }),
  );
  open("/");
  await screen.findByRole("option", { name: "Córdoba" });

  await userEvent.selectOptions(screen.getByLabelText("Ciudad"), "Córdoba");
  await userEvent.clear(screen.getByLabelText("Personas"));
  await userEvent.type(screen.getByLabelText("Personas"), "3");
  await userEvent.click(screen.getByRole("button", { name: "Buscar lugar" }));

  expect(await screen.findByRole("heading", { level: 1, name: "1 espacio" })).toBeInTheDocument();
  expect(window.location.pathname + window.location.search).toBe("/espacios?city=C%C3%B3rdoba&people=3");
  expect(asked.at(-1)).toBe("?city=C%C3%B3rdoba&people=3&size=50");
  await waitFor(() => expect(screen.getByLabelText("Ciudad")).toHaveValue("Córdoba"));
  expect(screen.getByLabelText("Personas")).toHaveValue(3);
});
