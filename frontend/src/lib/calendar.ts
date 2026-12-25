import type { Reservation } from "../types/Space";

const stamp = (time: string) => time.replace(/[-:]/g, "").slice(0, 15);
const text = (value: string) => value.replace(/([\\;,])/g, "\\$1");

/** An event for any calendar app, in the time of the space. */
export function toCalendar({ code, workspace, startTime, endTime, createdAt }: Reservation) {
  const zone = "TZID=America/Argentina/Cordoba";
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//WoodWork//ES",
    "BEGIN:VTIMEZONE",
    "TZID:America/Argentina/Cordoba",
    "BEGIN:STANDARD",
    "DTSTART:19700101T000000",
    "TZOFFSETFROM:-0300",
    "TZOFFSETTO:-0300",
    "END:STANDARD",
    "END:VTIMEZONE",
    "BEGIN:VEVENT",
    `UID:${code}@woodwork`,
    `DTSTAMP:${stamp(createdAt)}Z`,
    `DTSTART;${zone}:${stamp(startTime)}`,
    `DTEND;${zone}:${stamp(endTime)}`,
    `SUMMARY:${text(`Reserva en ${workspace.name}`)}`,
    `LOCATION:${text(`${workspace.address}, ${workspace.city}`)}`,
    `DESCRIPTION:${text(`Pase ${code}`)}`,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}
