import { expect, it } from "vitest";
import { arrivals, choose, departures, fromTimes, hoursBetween, toTimes } from "./slots";

/** From 08:00, half an hour each. */
const day = (...free: number[]) => {
  const time = (i: number) => `${String(8 + Math.floor(i / 2)).padStart(2, "0")}:${i % 2 ? "30" : "00"}:00`;
  return free.map((freeSeats, i) => ({ start: time(i), end: time(i + 1), freeSeats }));
};

it("starts with an hour, and a later slot makes it longer", () => {
  const slots = day(5, 5, 5, 5, 5);
  const hour = choose(slots, null, 1, 2);
  expect(hour).toEqual({ start: 1, end: 3 });
  expect(choose(slots, hour, 4, 2)).toEqual({ start: 1, end: 5 });
});

it("starts again when there is no room in between, or when an earlier slot is chosen", () => {
  const slots = day(5, 5, 5, 1, 5, 5);
  expect(choose(slots, { start: 0, end: 2 }, 4, 2)).toEqual({ start: 4, end: 6 });
  expect(choose(slots, { start: 4, end: 6 }, 0, 2)).toEqual({ start: 0, end: 2 });
});

it("ends with the slot when nothing fits after it, and refuses a lone one", () => {
  expect(choose(day(5, 5, 0), null, 1, 2)).toEqual({ start: 0, end: 2 });
  expect(choose(day(0, 5, 0), null, 1, 2)).toBeNull();
});

it("only offers arrivals and departures with room the whole time", () => {
  const slots = day(5, 5, 5, 1, 5, 5);
  expect(arrivals(slots, 2)).toEqual([0, 1, 4]);
  expect(departures(slots, 0, 2)).toEqual([2, 3]);
});

it("writes and reads the times of the address", () => {
  const slots = day(5, 5, 5, 5);
  expect(toTimes(slots, { start: 1, end: 4 })).toEqual({ from: "08:30", to: "10:00" });
  expect(fromTimes(slots, "08:30", "10:00")).toEqual({ start: 1, end: 4 });
  expect(fromTimes(slots, "10:00", "08:30")).toBeNull();
  expect(fromTimes(slots, "07:15", "09:00")).toBeNull();
  expect(hoursBetween("08:30", "10:00")).toBe(1.5);
});
