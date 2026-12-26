import { expect, it } from "vitest";
import { booking } from "../test/server";
import { toCalendar } from "./calendar";

it("describes the reservation in the time of the space", () => {
  const event = toCalendar(booking);
  expect(event).toContain("DTSTART;TZID=America/Argentina/Cordoba:20261228T090000\r\n");
  expect(event).toContain("DTEND;TZID=America/Argentina/Cordoba:20261228T100000\r\n");
  expect(event).toContain("DTSTAMP:20261225T183000Z\r\n");
  expect(event).toContain("LOCATION:Calle 100\\, Córdoba\r\n");
});
