import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import type { Reservation, Space } from "../types/Space";
import type { User } from "../types/User";

export const API = "http://api.test/v1/api";

export const vera: User = { id_user: 7, email: "vera@example.com", fullName: "Vera Paz", profilePicture: null, role: "USER" };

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
  rating: 4.5,
  reviews: 2,
  hidden: false,
};

/** Booked by Vera for the only day that the tests use. */
export const booking: Reservation = {
  id: 40,
  code: "K7M2QX",
  workspace: { id: 1, name: roble.name, city: roble.city, address: roble.address, image: roble.images[0] },
  startTime: "2026-12-28T09:00:00",
  endTime: "2026-12-28T10:00:00",
  numberOfPeople: 2,
  hourlyPrice: 3200,
  total: 6400,
  status: "CONFIRMED",
  createdAt: "2026-12-25T18:30:00Z",
  cancellable: true,
  reviewable: false,
  review: null,
};

export const page = (items: Space[]) => ({ items, page: 0, size: 50, total: items.length });

export const server = setupServer(
  http.post(`${API}/auth/login`, () => HttpResponse.json({ token: "good", id_user: vera.id_user })),
  http.get(`${API}/user/getUserById/7`, () => HttpResponse.json(vera)),
  http.get(`${API}/workspaces`, () => HttpResponse.json(page([roble]))),
  http.get(`${API}/workspaces/cities`, () => HttpResponse.json(["Córdoba", "Rosario"])),
  http.get(`${API}/workspaces/1/reviews`, () =>
    HttpResponse.json([
      { id: 9, author: "Lucía F.", rating: 5, comment: "Muy tranquilo.", createdAt: "2026-12-11T01:30:00Z" },
      { id: 8, author: "Bruno S.", rating: 4, comment: null, createdAt: "2026-12-01T15:00:00Z" },
    ]),
  ),
  http.get(`${API}/workspaces/1`, () => HttpResponse.json(roble)),
  http.post(`${API}/reservations`, () => HttpResponse.json(booking, { status: 201 })),
  http.get(`${API}/reservations/mine`, () => HttpResponse.json([booking])),
  http.get(`${API}/workspaces/1/availability`, () =>
    HttpResponse.json([
      { start: "08:00:00", end: "08:30:00", freeSeats: 12 },
      { start: "08:30:00", end: "09:00:00", freeSeats: 3 },
      { start: "09:00:00", end: "09:30:00", freeSeats: 6 },
      { start: "09:30:00", end: "10:00:00", freeSeats: 12 },
    ]),
  ),
);
