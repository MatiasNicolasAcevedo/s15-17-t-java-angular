import { http, HttpResponse } from "msw";
import type { AdminReservation, AdminSpace } from "../types/Admin";
import { API, booking, roble, server, vera } from "./server";

export const adminRoble: AdminSpace = {
  ...roble,
  slots: [
    { start: "08:00:00", end: "08:30:00", takenSeats: 0 },
    { start: "08:30:00", end: "09:00:00", takenSeats: 9 },
    { start: "09:00:00", end: "09:30:00", takenSeats: 3 },
    { start: "09:30:00", end: "10:00:00", takenSeats: 0 },
  ],
  upcoming: 2,
  deletable: false,
};

export const arrival: AdminReservation = { ...booking, user: { id: 7, fullName: "Lucía Ferrer", email: "lucia@example.com" } };

/** Whoever logs in is an administrator, and that is what the panel receives. */
export function serveAdmin(spaces: AdminSpace[], reservations: AdminReservation[] = []) {
  server.use(
    http.get(`${API}/user/getUserById/7`, () => HttpResponse.json({ ...vera, role: "ADMIN" })),
    http.get(`${API}/admin/workspaces`, () => HttpResponse.json(spaces)),
    http.get(`${API}/admin/reservations`, () => HttpResponse.json(reservations)),
  );
}
