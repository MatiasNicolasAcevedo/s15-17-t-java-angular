import { addDays, format, parseISO } from "date-fns";
import { es } from "date-fns/locale";
import type { Space, WeekDay } from "../types/Space";

/** The API takes reservations up to this many days ahead. */
export const MAX_DAYS_AHEAD = 90;

const pesos = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 2, minimumFractionDigits: 0 });

export const formatPrice = (amount: number) => pesos.format(amount);

/** A day as the API writes it. Local: `toISOString` would give tomorrow at night. */
export const toDay = (date: Date) => format(date, "yyyy-MM-dd");

/** «lunes 28 de diciembre» */
export const formatDay = (day: string) => format(parseISO(day), "EEEE d 'de' MMMM", { locale: es });

/** «08:00:00» as «8:00» */
export const formatTime = (time: string) => time.slice(0, 5).replace(/^0/, "");

export const seats = (count: number) => (count === 1 ? "1 lugar" : `${count} lugares`);

export const people = (count: number) => (count === 1 ? "1 persona" : `${count} personas`);

const WEEK: WeekDay[] = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"];

/** The first day after `from` on which the space opens. */
export function nextOpenDay(space: Space, from: Date) {
  for (let i = 1; i <= 7; i++) {
    const date = addDays(from, i);
    if (space.openDays.includes(WEEK[date.getDay()])) return toDay(date);
  }
  return null;
}
