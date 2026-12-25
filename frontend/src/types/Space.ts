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
