/** The same count as SeatMap and Availability in the API. */
import type { Slot } from "../types/Space";
import type { StoredReservation, StoredSpace } from "./store";
import { addDays, fromMinutes, now, toMinutes, weekDay } from "./time";

export const SLOT = 30;
export const MIN_DURATION = 60;
export const MAX_DAYS_AHEAD = 90;

/** Seats left in each half hour between two times of a day: two reservations that do not meet share the same seat. */
export function seatMap(space: StoredSpace, reservations: StoredReservation[], day: string, from: number, to: number): Slot[] {
  const taking = reservations.filter((r) => r.spaceId === space.id && r.status === "CONFIRMED" && r.startTime.startsWith(day));
  const slots: Slot[] = [];
  for (let start = from; start + SLOT <= to; start += SLOT) {
    const taken = taking
      .filter((r) => toMinutes(r.startTime) < start + SLOT && toMinutes(r.endTime) > start)
      .reduce((sum, r) => sum + r.numberOfPeople, 0);
    slots.push({ start: fromMinutes(start), end: fromMinutes(start + SLOT), freeSeats: Math.max(0, space.capacity - taken) });
  }
  return slots;
}

/** Every half hour of a day, also the ones that passed. Empty if it does not open. */
export const openHours = (space: StoredSpace, reservations: StoredReservation[], day: string) =>
  space.openDays.includes(weekDay(day))
    ? seatMap(space, reservations, day, toMinutes(space.openingTime), toMinutes(space.closingTime))
    : [];

export function isBookable(startTime: string) {
  const current = now();
  return startTime >= current && startTime.slice(0, 10) <= addDays(current.slice(0, 10), MAX_DAYS_AHEAD);
}

/** The same, without seats where it can no longer be booked. */
export const availability = (space: StoredSpace, reservations: StoredReservation[], day: string) =>
  openHours(space, reservations, day).map((slot) =>
    !space.hidden && isBookable(`${day}T${slot.start}`) ? slot : { ...slot, freeSeats: 0 },
  );

/** Whether those people can stay at least the shortest time allowed. */
export function hasRoom(space: StoredSpace, reservations: StoredReservation[], day: string, people: number) {
  let inARow = 0;
  return availability(space, reservations, day).some((slot) => {
    inARow = slot.freeSeats >= people ? inARow + 1 : 0;
    return inARow === MIN_DURATION / SLOT;
  });
}
