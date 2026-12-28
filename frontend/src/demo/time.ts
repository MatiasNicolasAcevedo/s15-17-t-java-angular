/** Dates and times of the spaces as text, such as «2026-12-28» and «2026-12-28T10:00:00»: they sort by themselves. */
import type { WeekDay } from "../types/Space";

const ZONE = "America/Argentina/Cordoba";
const WEEK: WeekDay[] = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"];
const DAY_MS = 24 * 60 * 60 * 1000;

const atMidnight = (day: string) => new Date(`${day}T00:00:00Z`);

/** Swedish writes dates like the API. */
export const now = () => new Date().toLocaleString("sv-SE", { timeZone: ZONE }).replace(" ", "T");

export const today = () => now().slice(0, 10);

export const addDays = (day: string, days: number) => new Date(atMidnight(day).getTime() + days * DAY_MS).toISOString().slice(0, 10);

export const daysBetween = (from: string, to: string) => (atMidnight(to).getTime() - atMidnight(from).getTime()) / DAY_MS;

export const weekDay = (day: string) => WEEK[atMidnight(day).getUTCDay()];

/** The time of a day in minutes. Takes «10:30» and also the whole «2026-12-28T10:30:00». */
export function toMinutes(time: string) {
  const [hours, minutes] = time.slice(time.indexOf("T") + 1).split(":").map(Number);
  return hours * 60 + minutes;
}

export const fromMinutes = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}:00`;

/** «2026-12-28», if that day exists. */
export const isDay = (text: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(text) && !Number.isNaN(atMidnight(text).getTime()) && addDays(text, 0) === text;

/** The instant of a local time. Argentina has a single zone and does not change its clocks. */
export const toInstant = (time: string) => new Date(`${time}-03:00`).toISOString();
