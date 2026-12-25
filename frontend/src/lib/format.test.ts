import { expect, it } from "vitest";
import { roble } from "../test/server";
import { firstBookableDay, formatOpenDays } from "./format";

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
