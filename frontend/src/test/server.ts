import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";

export const API = "http://api.test/v1/api";

export const vera = { id_user: 7, email: "vera@example.com", fullName: "Vera Paz", profilePicture: null };

export const server = setupServer(
  http.post(`${API}/auth/login`, () => HttpResponse.json({ token: "good", id_user: vera.id_user })),
  http.get(`${API}/user/getUserById/7`, () => HttpResponse.json(vera)),
  http.get(`${API}/workspace/listOfWorkspaces`, () => new HttpResponse(null, { status: 204 })),
);
