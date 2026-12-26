import type { AdminReservation, AdminSpace } from "../types/Admin";

type Slots = AdminSpace["slots"];

const halfHour = (time: string) => Number(time.slice(0, 2)) * 2 + Number(time.slice(3, 5)) / 30;

/** The half hours from the first that opens to the last that closes, as «08:30». */
export function dayAxis(spaces: AdminSpace[]) {
  const slots = spaces.flatMap((space) => space.slots);
  if (!slots.length) return [];
  const first = Math.min(...slots.map(({ start }) => halfHour(start)));
  const last = Math.max(...slots.map(({ start }) => halfHour(start)));
  return Array.from({ length: last - first + 1 }, (_, i) => {
    const at = first + i;
    return `${String(Math.floor(at / 2)).padStart(2, "0")}:${at % 2 ? "30" : "00"}`;
  });
}

/** From 0 to 100: how much of what could be booked that day was booked. */
export const occupancy = ({ slots, capacity }: Pick<AdminSpace, "slots" | "capacity">) =>
  Math.round((slots.reduce((sum, { takenSeats }) => sum + takenSeats, 0) / (slots.length * capacity)) * 100);

export const busiest = (slots: Slots) => slots.reduce((a, b) => (b.takenSeats > a.takenSeats ? b : a));

/** The moment with most people. Counted from the reservations, because a space may have changed its hours or seats after them. */
export function peakOf(reservations: AdminReservation[]) {
  const confirmed = reservations.filter(({ status }) => status === "CONFIRMED");
  let peak: { time: string; taken: number } | null = null;
  // The count only grows when someone arrives
  for (const { startTime: moment } of confirmed) {
    const there = confirmed.filter(({ startTime, endTime }) => startTime <= moment && moment < endTime);
    const taken = there.reduce((sum, { numberOfPeople }) => sum + numberOfPeople, 0);
    if (!peak || taken > peak.taken) peak = { time: moment.split("T")[1], taken };
  }
  return peak;
}

/** What does not match between a space and who booked it before it changed. */
export function mismatch({ slots, capacity }: Pick<AdminSpace, "slots" | "capacity">, reservations: AdminReservation[]) {
  const confirmed = reservations.filter(({ status }) => status === "CONFIRMED");
  const peak = peakOf(confirmed);
  return {
    outside: confirmed.filter(
      ({ startTime, endTime }) =>
        !slots.length || startTime.split("T")[1] < slots[0].start || endTime.split("T")[1] > slots[slots.length - 1].end,
    ).length,
    crowded: peak && peak.taken > capacity ? peak : null,
  };
}
