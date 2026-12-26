import { addDays, addHours, format, parseISO } from "date-fns";
import { es } from "date-fns/locale";
import type { Space, WeekDay } from "../types/Space";

/** The API takes reservations up to this many days ahead. */
export const MAX_DAYS_AHEAD = 90;

const SPACE_ZONE = "America/Argentina/Cordoba";

const pesos = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 2, minimumFractionDigits: 0 });

export const formatPrice = (amount: number) => pesos.format(amount);

/** A day as the API writes it. Local: `toISOString` would give tomorrow at night. */
export const toDay = (date: Date) => format(date, "yyyy-MM-dd");

/** «lunes 28 de diciembre» */
export const formatDay = (day: string) => format(parseISO(day), "EEEE d 'de' MMMM", { locale: es });

/** An instant of the API as «28 de diciembre de 2026», in the time of the spaces. */
export const formatInstant = (instant: string) =>
  new Date(instant).toLocaleDateString("es-AR", { timeZone: SPACE_ZONE, day: "numeric", month: "long", year: "numeric" });

/** «08:00:00» as «8:00» */
export const formatTime = (time: string) => time.slice(0, 5).replace(/^0/, "");

export const seats = (count: number) => (count === 1 ? "1 lugar" : `${count} lugares`);

export const people = (count: number) => (count === 1 ? "1 persona" : `${count} personas`);

/** Now in the city of the spaces, wherever the browser is. Good to read its day and time, not as an instant. */
export const spaceNow = () => new Date(new Date().toLocaleString("en-US", { timeZone: SPACE_ZONE }));

export const reviewCount = (count: number) => (count === 1 ? "1 opinión" : `${count} opiniones`);

const WEEK: WeekDay[] = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"];

const isOpenOn = (space: Space, date: Date) => space.openDays.includes(WEEK[date.getDay()]);

/** The first day after `from` on which the space opens. */
export function nextOpenDay(space: Space, from: Date) {
  for (let i = 1; i <= 7; i++) {
    const date = addDays(from, i);
    if (isOpenOn(space, date)) return toDay(date);
  }
  return null;
}

/** Today, if there is still an hour before it closes; if not, the next day it opens. */
export function firstBookableDay(space: Space, now: Date) {
  const anHourLater = format(addHours(now, 1), "HH:mm:ss");
  const fitsToday = isOpenOn(space, now) && anHourLater > format(now, "HH:mm:ss") && anHourLater <= space.closingTime;
  return fitsToday ? toDay(now) : nextOpenDay(space, now);
}

export const DAY_NAMES: Record<WeekDay, string> = {
  MONDAY: "lunes", TUESDAY: "martes", WEDNESDAY: "miércoles", THURSDAY: "jueves", FRIDAY: "viernes", SATURDAY: "sábado", SUNDAY: "domingo",
};

/** «lunes a sábado», or the list when they are not in a row. */
export function formatOpenDays(days: WeekDay[]) {
  const order = Object.keys(DAY_NAMES) as WeekDay[];
  const sorted = order.filter((day) => days.includes(day));
  const inARow = order.indexOf(sorted[sorted.length - 1]) - order.indexOf(sorted[0]) === sorted.length - 1;
  if (sorted.length === 7) return "todos los días";
  const names = sorted.map((day) => DAY_NAMES[day]);
  if (inARow && names.length > 2) return `${names[0]} a ${names[names.length - 1]}`;
  return names.length > 1 ? `${names.slice(0, -1).join(", ")} y ${names[names.length - 1]}` : names[0];
}
