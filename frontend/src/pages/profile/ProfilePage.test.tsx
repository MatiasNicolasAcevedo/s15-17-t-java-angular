import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { beforeEach, expect, it } from "vitest";
import { logIn } from "../../test/logIn";
import { open } from "../../test/open";
import { API, server, vera } from "../../test/server";

const picture = new File(["x"], "yo.png", { type: "image/png" });

beforeEach(async () => {
  localStorage.clear();
  open("/perfil");
  await logIn();
  await screen.findByRole("heading", { name: "Tu perfil" });
});

it("changes the name here and in the header", async () => {
  server.use(
    http.put(`${API}/user/updateUser/7`, async ({ request }) =>
      HttpResponse.json({ ...vera, fullName: (await request.formData()).get("fullName") }),
    ),
  );
  const name = screen.getByLabelText("Nombre y apellido");
  expect(name).toHaveValue("Vera Paz");
  await userEvent.clear(name);
  await userEvent.type(name, "Verónica Paz{Enter}");

  expect(await screen.findByText("Nombre guardado.")).toBeInTheDocument();
  expect(within(screen.getByRole("navigation", { name: "Principal" })).getByText("Verónica Paz")).toBeInTheDocument();
});

it("shows next to the name what the server does not accept", async () => {
  server.use(
    http.put(`${API}/user/updateUser/7`, () =>
      HttpResponse.json({ detail: "Revisá los datos.", errors: { fullName: "El nombre solo puede tener letras y espacios." } }, { status: 400 }),
    ),
  );
  await userEvent.type(screen.getByLabelText("Nombre y apellido"), "<{Enter}");
  await waitFor(() => expect(screen.getByLabelText("Nombre y apellido")).toHaveAccessibleDescription(/letras y espacios/));
});

it("does not accept a name of only spaces, and forgets that the last one was saved", async () => {
  const name = screen.getByLabelText("Nombre y apellido");
  server.use(http.put(`${API}/user/updateUser/7`, () => HttpResponse.json(vera)));
  await userEvent.type(name, "{Enter}");
  await screen.findByText("Nombre guardado.");
  await userEvent.clear(name);
  await userEvent.type(name, "   {Enter}");

  await waitFor(() => expect(name).toHaveAccessibleDescription("Ingresá tu nombre."));
  expect(screen.queryByText("Nombre guardado.")).not.toBeInTheDocument();
});

it("shows a wrong current password in its field, and then changes it", async () => {
  let body: unknown;
  server.use(
    http.put(
      `${API}/user/changeUserPassword/7`,
      () => HttpResponse.json({ detail: "Revisá los datos.", errors: { currentPassword: "No es tu contraseña actual." } }, { status: 400 }),
      { once: true },
    ),
    http.put(`${API}/user/changeUserPassword/7`, async ({ request }) => {
      body = await request.json();
      return HttpResponse.json(vera);
    }),
  );
  const current = screen.getByLabelText("Contraseña actual");
  await userEvent.type(current, "Mala123!");
  await userEvent.type(screen.getByLabelText("Contraseña nueva"), "Nueva123!");
  await userEvent.click(screen.getByRole("button", { name: "Cambiar contraseña" }));

  await waitFor(() => expect(current).toHaveAccessibleDescription("No es tu contraseña actual."));
  await waitFor(() => expect(current).toHaveFocus());
  await userEvent.clear(current);
  await userEvent.type(current, "Clave123!{Enter}");

  expect(await screen.findByText("Contraseña cambiada.")).toBeInTheDocument();
  expect(body).toEqual({ currentPassword: "Clave123!", password: "Nueva123!" });
  expect(current).toHaveValue("");
});

it("uploads a photo and shows it from the API", async () => {
  server.use(http.put(`${API}/user/updateUser/7`, () => HttpResponse.json({ ...vera, profilePicture: "/v1/api/images/abc" })));
  await userEvent.upload(screen.getByLabelText("Agregar una foto"), picture);

  expect(await screen.findByRole("img", { name: "Tu foto" })).toHaveAttribute("src", "http://api.test/v1/api/images/abc");
  expect(screen.getByLabelText("Cambiar la foto")).toBeInTheDocument();
});

it("explains a photo that does not work", async () => {
  const huge = new File([new Uint8Array(5 * 1024 * 1024 + 1)], "enorme.png", { type: "image/png" });
  await userEvent.upload(screen.getByLabelText("Agregar una foto"), huge);
  expect(await screen.findByRole("alert")).toHaveTextContent("no puede pesar más de 5 MB");

  server.use(http.put(`${API}/user/updateUser/7`, () => HttpResponse.json({ detail: "La imagen tiene que ser JPEG o PNG." }, { status: 400 })));
  await userEvent.upload(screen.getByLabelText("Agregar una foto"), picture);
  expect(await screen.findByText("La imagen tiene que ser JPEG o PNG.")).toBeInTheDocument();
});
