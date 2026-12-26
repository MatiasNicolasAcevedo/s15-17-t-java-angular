import type { AdminSpace } from "../types/Admin";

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

/** All the spaces together. */
export function dayPeak(spaces: AdminSpace[]) {
  const peak = { time: "", taken: 0 };
  for (const time of dayAxis(spaces)) {
    const taken = spaces.reduce((sum, { slots }) => sum + (slots.find(({ start }) => start.startsWith(time))?.takenSeats ?? 0), 0);
    if (taken > peak.taken) Object.assign(peak, { time, taken });
  }
  return peak.taken ? peak : null;
}
