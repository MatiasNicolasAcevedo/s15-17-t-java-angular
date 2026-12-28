export type Amenity =
  | "WIFI" | "COFFEE" | "MEETING_ROOM" | "PHONE_BOOTH" | "QUIET_ZONE" | "MONITORS"
  | "PRINTER" | "LOCKERS" | "PATIO" | "BIKE_RACK" | "PARKING" | "ACCESSIBLE";

export type WeekDay = "MONDAY" | "TUESDAY" | "WEDNESDAY" | "THURSDAY" | "FRIDAY" | "SATURDAY" | "SUNDAY";

export interface Space {
  id: number;
  name: string;
  city: string;
  address: string;
  description: string;
  hourlyPrice: number;
  capacity: number;
  openDays: WeekDay[];
  /** Local time of the space, such as «08:00:00». */
  openingTime: string;
  closingTime: string;
  amenities: Amenity[];
  /** The first one is the cover. */
  images: string[];
  /** Average from 1 to 5; null without reviews. */
  rating: number | null;
  reviews: number;
  /** Not offered any more; whoever had booked it can still see it. */
  hidden: boolean;
}

export interface Slot {
  start: string;
  end: string;
  freeSeats: number;
}

export interface Page<T> {
  items: T[];
  page: number;
  size: number;
  total: number;
}

export interface Reservation {
  id: number;
  /** What the person shows when they arrive. */
  code: string;
  workspace: { id: number; name: string; city: string; address: string; image: string | null };
  /** Local time of the space, such as «2026-12-28T10:00:00». */
  startTime: string;
  endTime: string;
  numberOfPeople: number;
  hourlyPrice: number;
  total: number;
  status: "CONFIRMED" | "CANCELLED";
  createdAt: string;
  cancellable: boolean;
  /** It ended and has no review yet. */
  reviewable: boolean;
  review: { rating: number; comment: string | null } | null;
}

export interface Review {
  id: number;
  /** First name and an initial. */
  author: string;
  rating: number;
  comment: string | null;
  createdAt: string;
}
