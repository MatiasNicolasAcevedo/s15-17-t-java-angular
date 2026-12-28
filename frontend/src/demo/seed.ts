/** Like DemoData in the API: the same spaces, people and reviews, and made up reservations around today. */
import { reviews, spaces } from "virtual:demo-data";
import type { Amenity } from "../types/Space";
import { newCode, priceOf } from "./reservations";
import { SLOT, seatMap } from "./seats";
import type { State, StoredReservation, StoredSpace, StoredUser } from "./store";
import { addDays, fromMinutes, toInstant, today, toMinutes, weekDay } from "./time";

const DAYS_WITH_PEOPLE = 14;

/** In the order in which the API gives them. */
export const AMENITIES: Amenity[] = [
  "WIFI", "COFFEE", "MEETING_ROOM", "PHONE_BOOTH", "QUIET_ZONE", "MONITORS",
  "PRINTER", "LOCKERS", "PATIO", "BIKE_RACK", "PARKING", "ACCESSIBLE",
];

const PEOPLE = [
  ["admin@woodwork.local", "Admin WoodWork"],
  ["vera@woodwork.local", "Vera Paz"],
  ["bruno@woodwork.local", "Bruno Sosa"],
  ["lucia@woodwork.local", "Lucía Ferrer"],
  ["tomas@woodwork.local", "Tomás Rey"],
  ["ines@woodwork.local", "Inés Quiroga"],
];

/** Always the same sequence (mulberry32), so that every visit starts with the same demo. */
function sequence(start: number) {
  let state = start;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
}

export function seed(): State {
  const random = sequence(20240517);
  const below = (limit: number) => Math.floor(random() * limit);
  const firstDay = today();

  const users: StoredUser[] = PEOPLE.map(([email, fullName], i) => ({
    id_user: i + 1, email, fullName, profilePicture: null, role: i === 0 ? "ADMIN" : "USER", password: null,
  }));
  const [, vera, ...others] = users;
  const catalog: StoredSpace[] = spaces.map((space, i) => ({
    ...space, id: i + 1, amenities: AMENITIES.filter((amenity) => space.amenities.includes(amenity)),
    openingTime: `${space.openingTime}:00`, closingTime: `${space.closingTime}:00`, hidden: false,
  }));

  const all: StoredReservation[] = [];
  const add = (user: StoredUser, space: StoredSpace, day: string, start: number, end: number, people: number, bookedOn: string) => {
    const startTime = `${day}T${fromMinutes(start)}`;
    const endTime = `${day}T${fromMinutes(end)}`;
    const reservation: StoredReservation = {
      id: all.length + 1,
      code: newCode(all, random),
      spaceId: space.id,
      userId: user.id_user,
      startTime,
      endTime,
      numberOfPeople: people,
      hourlyPrice: space.hourlyPrice,
      total: priceOf(space.hourlyPrice, people, startTime, endTime),
      status: "CONFIRMED",
      createdAt: toInstant(`${bookedOn}T10:00:00`),
      review: null,
    };
    all.push(reservation);
    return reservation;
  };
  /** On the first day it opens from `days` after today. */
  const visit = (user: StoredUser, space: StoredSpace, days: number, from: string, to: string, people: number) => {
    let day = addDays(firstDay, days);
    while (!space.openDays.includes(weekDay(day))) day = addDays(day, 1);
    return add(user, space, day, toMinutes(from), toMinutes(to), people, addDays(firstDay, Math.min(-3, days - 3)));
  };

  // Two that already happened, one ahead and one cancelled
  visit(vera, catalog[1], -26, "10:00", "13:00", 1);
  visit(vera, catalog[0], -12, "09:00", "12:30", 2);
  visit(vera, catalog[2], 6, "09:30", "12:00", 1);
  visit(vera, catalog[3], 9, "14:00", "16:00", 4).status = "CANCELLED";

  for (const space of catalog) {
    const opening = toMinutes(space.openingTime);
    const slots = (toMinutes(space.closingTime) - opening) / SLOT;
    for (let days = 0; days < DAYS_WITH_PEOPLE; days++) {
      const day = addDays(firstDay, days);
      if (!space.openDays.includes(weekDay(day))) continue;
      for (const user of others) {
        const first = below(slots - 3);
        const start = opening + first * SLOT;
        const end = start + Math.min(slots - first, 3 + below(8)) * SLOT;
        const people = 1 + below(Math.max(1, Math.floor(space.capacity / 2)));
        if (seatMap(space, all, day, start, end).every(({ freeSeats }) => freeSeats >= people)) {
          add(user, space, day, start, end, people, addDays(firstDay, -2));
        }
      }
    }
  }

  reviews.forEach(({ workspace, author, rating, comment }, i) => {
    const space = catalog.find(({ name }) => name === workspace)!;
    const user = others.find(({ email }) => email === author)!;
    // Never closer than ten days, so that moving to the next open day cannot reach today
    const reservation = visit(user, space, -40 + 2 * i, "10:00", "12:00", 1);
    const nextDay = addDays(reservation.startTime.slice(0, 10), 1);
    reservation.review = { rating, comment: comment ?? null, createdAt: toInstant(`${nextDay}T08:00:00`) };
  });

  return { users, spaces: catalog, reservations: all, nextId: 1000 };
}
