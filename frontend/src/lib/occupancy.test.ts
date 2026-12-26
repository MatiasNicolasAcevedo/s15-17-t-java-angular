import { expect, it } from "vitest";
import { roble } from "../test/server";
import type { AdminSpace } from "../types/Admin";
import { dayAxis, dayPeak, occupancy } from "./occupancy";

const space = (capacity: number, ...taken: [start: string, takenSeats: number][]): AdminSpace => ({
  ...roble,
  capacity,
  upcoming: 0,
  deletable: false,
  slots: taken.map(([start, takenSeats]) => ({ start: `${start}:00`, end: "", takenSeats })),
});

it("covers from the first opening to the last closing", () => {
  expect(dayAxis([space(4, ["09:30", 0], ["10:00", 0]), space(4, ["08:30", 0]), space(4)])).toEqual(["08:30", "09:00", "09:30", "10:00"]);
  expect(dayAxis([space(4)])).toEqual([]);
});

it("measures what was booked over what could be booked", () => {
  expect(occupancy(space(4, ["09:30", 4], ["10:00", 0]))).toBe(50);
});

it("finds the moment with most people in all the spaces", () => {
  expect(dayPeak([space(4, ["09:30", 3], ["10:00", 2]), space(4, ["10:00", 2])])).toEqual({ time: "10:00", taken: 4 });
  expect(dayPeak([space(4, ["09:30", 0])])).toBeNull();
});
