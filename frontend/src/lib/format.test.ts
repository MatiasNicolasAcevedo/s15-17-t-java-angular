import { afterEach, expect, it, vi } from "vitest";
import { roble } from "../test/server";
import { firstBookableDay, formatOpenDays, spaceNow, toDay } from "./format";

const weekdays = { ...roble, openDays: ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY"] as typeof roble.openDays, closingTime: "18:00:00" };

it("offers today only if an hour still fits", () => {
  expect(firstBookableDay(weekdays, new Date(2026, 11, 24, 16, 50))).toBe("2026-12-24");
  expect(firstBookableDay(weekdays, new Date(2026, 11, 24, 17, 10))).toBe("2026-12-25");
  expect(firstBookableDay(weekdays, new Date(2026, 11, 24, 23, 30))).toBe("2026-12-25");
  expect(firstBookableDay(weekdays, new Date(2026, 11, 26, 9))).toBe("2026-12-28");
});

it("names the days it opens", () => {
  expect(formatOpenDays(weekdays.openDays)).toBe("lunes a viernes");
  expect(formatOpenDays(roble.openDays)).toBe("todos los días");
  expect(formatOpenDays(["SATURDAY", "MONDAY"])).toBe("lunes y sábado");
  expect(formatOpenDays(["SUNDAY"])).toBe("domingo");
});

afterEach(() => vi.useRealTimers());

it("counts the days where the spaces are", () => {
  vi.useFakeTimers();
  // Already the 26th in London, still the 25th in Córdoba
  vi.setSystemTime(new Date("2026-12-26T01:30:00Z"));
  expect(toDay(spaceNow())).toBe("2026-12-25");
  expect(spaceNow().getHours()).toBe(22);
});
