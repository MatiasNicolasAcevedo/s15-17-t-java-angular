import { expect, it } from "vitest";
import { arrival } from "../test/admin";
import { roble } from "../test/server";
import type { AdminReservation, AdminSpace } from "../types/Admin";
import { dayAxis, mismatch, occupancy, peakOf } from "./occupancy";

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

const visit = (from: string, to: string, numberOfPeople: number, status: AdminReservation["status"] = "CONFIRMED"): AdminReservation => ({
  ...arrival,
  startTime: `2026-12-28T${from}:00`,
  endTime: `2026-12-28T${to}:00`,
  numberOfPeople,
  status,
});

it("finds the moment with most people", () => {
  const visits = [visit("09:00", "10:00", 3), visit("09:30", "11:00", 2), visit("10:00", "11:00", 2), visit("09:30", "10:00", 9, "CANCELLED")];
  expect(peakOf(visits)).toEqual({ time: "09:30:00", taken: 5 });
  expect(peakOf([])).toBeNull();
});

it("notices who booked before the space changed", () => {
  const open = { capacity: 4, slots: [{ start: "09:00:00", end: "09:30:00", takenSeats: 0 }, { start: "09:30:00", end: "10:00:00", takenSeats: 0 }] };
  expect(mismatch(open, [visit("09:00", "10:00", 4)])).toEqual({ outside: 0, crowded: null });
  expect(mismatch(open, [visit("08:30", "09:30", 1), visit("09:00", "10:30", 1), visit("07:00", "08:00", 1, "CANCELLED")])).toEqual({ outside: 2, crowded: null });
  expect(mismatch({ ...open, slots: [] }, [visit("09:00", "10:00", 1)]).outside).toBe(1);
  expect(mismatch({ ...open, capacity: 2 }, [visit("09:00", "10:00", 4)]).crowded).toEqual({ time: "09:00:00", taken: 4 });
});
