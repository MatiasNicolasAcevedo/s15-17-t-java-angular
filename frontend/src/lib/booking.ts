import { isValid, parseISO } from "date-fns";
import { hoursBetween } from "./slots";

const isDay = (day: string) => /^\d{4}-\d{2}-\d{2}$/.test(day) && isValid(parseISO(day));

export interface Booking {
  date: string;
  from: string;
  to: string;
  people: number;
}

/** What is being booked travels in the address: it survives logging in, reloading and sharing. */
export function readBooking(params: URLSearchParams): Booking | null {
  const date = params.get("date") ?? "";
  const from = params.get("from") ?? "";
  const to = params.get("to") ?? "";
  const people = readPeople(params);
  const isTime = (time: string) => /^\d{2}:\d{2}$/.test(time);
  return isDay(date) && isTime(from) && isTime(to) && from < to ? { date, from, to, people } : null;
}

export function readPeople(params: URLSearchParams) {
  const people = Number(params.get("people"));
  return Number.isInteger(people) && people > 0 ? people : 1;
}

export const totalPrice = (hourlyPrice: number, { from, to, people }: Booking) => hourlyPrice * hoursBetween(from, to) * people;

export const formatHours = (from: string, to: string) => {
  const hours = hoursBetween(from, to);
  return hours === 1 ? "1 hora" : `${hours.toLocaleString("es-AR")} horas`;
};
