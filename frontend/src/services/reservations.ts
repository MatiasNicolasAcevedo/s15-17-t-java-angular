import type { Reservation } from "../types/Space";
import { request } from "./http";

interface NewReservation {
  workspaceId: number;
  /** Local time of the space, without a zone: the API rejects «Z». */
  startTime: string;
  endTime: string;
  numberOfPeople: number;
}

export const createReservation = (reservation: NewReservation) =>
  request<Reservation>("/reservations", { method: "POST", body: reservation });

export const fetchMyReservations = (signal?: AbortSignal) => request<Reservation[]>("/reservations/mine", { signal });

export const cancelReservation = (id: number) => request<null>(`/reservations/${id}`, { method: "DELETE" });

export const reviewReservation = (id: number, rating: number, comment: string) =>
  request<Reservation>(`/reservations/${id}/review`, { method: "POST", body: { rating, comment } });
