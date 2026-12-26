import type { Slot } from "../types/Space";

/** Positions in the list of slots: `end` is not included. */
export interface Range {
  start: number;
  end: number;
}

/** The API books an hour or more. */
const MIN_SLOTS = 2;

const hasRoom = (slots: Slot[], { start, end }: Range, people: number) =>
  start >= 0 && end <= slots.length && slots.slice(start, end).every((slot) => slot.freeSeats >= people);

export const isValid = (slots: Slot[], range: Range, people: number) =>
  range.end - range.start >= MIN_SLOTS && hasRoom(slots, range, people);

/** The shortest stay around that slot: from it if possible, or ending with it. */
function shortest(slots: Slot[], at: number, people: number): Range | null {
  const options = [
    { start: at, end: at + MIN_SLOTS },
    { start: at + 1 - MIN_SLOTS, end: at + 1 },
  ];
  return options.find((range) => hasRoom(slots, range, people)) ?? null;
}

/**
 * What choosing a slot does: the first one sets when to arrive, and a later one, when to leave.
 * With no room in between, it starts again from the chosen one.
 */
export function choose(slots: Slot[], current: Range | null, at: number, people: number): Range | null {
  if (current && at >= current.end) {
    const longer = { start: current.start, end: at + 1 };
    if (hasRoom(slots, longer, people)) return longer;
  }
  return shortest(slots, at, people);
}

/** When you can arrive, and until when you can stay if you arrive at `start`. */
export const arrivals = (slots: Slot[], people: number) =>
  slots.flatMap((_, start) => (hasRoom(slots, { start, end: start + MIN_SLOTS }, people) ? [start] : []));

export function departures(slots: Slot[], start: number, people: number) {
  const ends: number[] = [];
  for (let end = start + MIN_SLOTS; hasRoom(slots, { start, end }, people); end++) ends.push(end);
  return ends;
}

const short = (time: string) => time.slice(0, 5);

/** As it goes in the address: `from=10:00&to=12:30`. */
export const toTimes = (slots: Slot[], { start, end }: Range) => ({ from: short(slots[start].start), to: short(slots[end - 1].end) });

export function fromTimes(slots: Slot[], from: string | null, to: string | null): Range | null {
  const start = slots.findIndex((slot) => short(slot.start) === from);
  const end = slots.findIndex((slot) => short(slot.end) === to) + 1;
  return start >= 0 && end > start ? { start, end } : null;
}

/** Times such as «10:00» and «12:30». */
export function hoursBetween(from: string, to: string) {
  const minutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
  return (minutes(to) - minutes(from)) / 60;
}
