import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import type { Space } from "../types/Space";

export const API = "http://api.test/v1/api";

export const vera = { id_user: 7, email: "vera@example.com", fullName: "Vera Paz", profilePicture: null };

export const roble: Space = {
  id: 1,
  name: "Casa Roble",
  city: "Córdoba",
  address: "Calle 100",
  description: "Mesas largas y un patio.",
  hourlyPrice: 3200,
  capacity: 12,
  openDays: ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY", "SUNDAY"],
  openingTime: "08:00:00",
  closingTime: "10:00:00",
  amenities: ["WIFI", "COFFEE", "PATIO", "BIKE_RACK"],
  images: ["/spaces/casa-roble-1.svg", "/spaces/casa-roble-2.svg"],
};

export const page = (items: Space[]) => ({ items, page: 0, size: 50, total: items.length });

export const server = setupServer(
  http.post(`${API}/auth/login`, () => HttpResponse.json({ token: "good", id_user: vera.id_user })),
  http.get(`${API}/user/getUserById/7`, () => HttpResponse.json(vera)),
  http.get(`${API}/workspaces`, () => HttpResponse.json(page([roble]))),
  http.get(`${API}/workspaces/cities`, () => HttpResponse.json(["Córdoba", "Rosario"])),
  http.get(`${API}/workspaces/1/availability`, () =>
    HttpResponse.json([
      { start: "08:00:00", end: "08:30:00", freeSeats: 12 },
      { start: "08:30:00", end: "09:00:00", freeSeats: 3 },
      { start: "09:00:00", end: "09:30:00", freeSeats: 6 },
      { start: "09:30:00", end: "10:00:00", freeSeats: 12 },
    ]),
  ),
);
