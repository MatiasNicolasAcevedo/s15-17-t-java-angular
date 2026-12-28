import type { StoredReservation } from "./store";
import { toMinutes } from "./time";

/** Without the characters that look alike: 0 and O, 1, I and L. */
const CHARACTERS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

export function newCode(taken: StoredReservation[], random = Math.random) {
  let code: string;
  do {
    code = Array.from({ length: 6 }, () => CHARACTERS[Math.floor(random() * CHARACTERS.length)]).join("");
  } while (taken.some((reservation) => reservation.code === code));
  return code;
}

/** Hours × people × hourly price, in cents until the end so that it does not lose any. */
export const priceOf = (hourlyPrice: number, people: number, startTime: string, endTime: string) =>
  Math.round((Math.round(hourlyPrice * 100) * people * (toMinutes(endTime) - toMinutes(startTime))) / 60) / 100;
