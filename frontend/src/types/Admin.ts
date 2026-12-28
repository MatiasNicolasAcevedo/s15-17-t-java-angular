import type { Reservation, Space } from "./Space";

/** A space and how it is on the day that was asked. */
export interface AdminSpace extends Space {
  /** Every half hour of that day, also the ones that passed. Empty if it does not open. */
  slots: { start: string; end: string; takenSeats: number }[];
  /** Confirmed reservations that have not ended, of any day. */
  upcoming: number;
  /** It never had a reservation. */
  deletable: boolean;
}

export interface AdminReservation extends Reservation {
  user: { id: number; fullName: string; email: string };
}

/** What the form sends. */
export type SpaceData = Omit<Space, "id" | "images" | "rating" | "reviews" | "hidden" | "hourlyPrice" | "capacity"> & {
  hourlyPrice: number | null;
  capacity: number | null;
};
