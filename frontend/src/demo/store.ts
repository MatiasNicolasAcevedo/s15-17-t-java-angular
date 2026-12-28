/** The data of the demo, in this browser. */
import type { Space } from "../types/Space";
import type { User } from "../types/User";
import { seed } from "./seed";
import { session } from "../services/session";
import { daysBetween, today } from "./time";

export interface StoredUser extends User {
  /** Null for the accounts of the demo, until they change it: their password is public. */
  password: { salt: string; hash: string } | null;
}

export type StoredSpace = Omit<Space, "rating" | "reviews">;

export interface StoredReservation {
  id: number;
  code: string;
  spaceId: number;
  userId: number;
  startTime: string;
  endTime: string;
  numberOfPeople: number;
  hourlyPrice: number;
  total: number;
  status: "CONFIRMED" | "CANCELLED";
  createdAt: string;
  review: { rating: number; comment: string | null; createdAt: string } | null;
}

export interface State {
  users: StoredUser[];
  spaces: StoredSpace[];
  reservations: StoredReservation[];
  nextId: number;
}

const KEY = "woodwork-demo";
/** Raise it when the shape of the data or the seed changes: whoever comes back starts with the new one. */
const VERSION = 1;
/** The seed is relative to the day it was made. After this, whoever comes back starts again, with a full calendar. */
const MAX_AGE_DAYS = 7;

interface Saved {
  version: number;
  day: string;
  state: State;
}

function readSaved(): State | null {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null") as Saved | null;
    return saved?.version === VERSION && daysBetween(saved.day, today()) <= MAX_AGE_DAYS ? saved.state : null;
  } catch {
    return null;
  }
}

/** Saves the seed the first time, so that its date is the one of the first visit. */
export function readState(): State {
  const saved = readSaved();
  if (saved) return saved;
  const state = seed();
  localStorage.setItem(KEY, JSON.stringify({ version: VERSION, day: today(), state } satisfies Saved));
  return state;
}

/** Throws if the browser has no room left: only happens with many pictures. */
export function saveState(state: State) {
  const { day } = JSON.parse(localStorage.getItem(KEY)!) as Saved;
  localStorage.setItem(KEY, JSON.stringify({ version: VERSION, day, state } satisfies Saved));
}

export function resetDemo() {
  localStorage.removeItem(KEY);
  session.clear();
}
