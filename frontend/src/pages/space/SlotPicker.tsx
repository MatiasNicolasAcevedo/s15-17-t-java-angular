import { useEffect, useRef } from "react";
import { control } from "../../components/Field";
import { formatTime } from "../../lib/format";
import { arrivals, choose, departures, type Range } from "../../lib/slots";
import type { Slot } from "../../types/Space";

interface SlotPickerProps {
  slots: Slot[];
  capacity: number;
  people: number;
  range: Range | null;
  onChange: (range: Range | null) => void;
}

/**
 * The day in half hours: the higher the green, the more free seats. Touching the bars and using the two
 * lists do the same; the lists are for the keyboard and for screen readers.
 */
export default function SlotPicker({ slots, capacity, people, range, onChange }: SlotPickerProps) {
  const starts = arrivals(slots, people);
  const ends = range ? departures(slots, range.start, people) : [];
  const strip = useRef<HTMLDivElement>(null);
  const first = range?.start ?? starts[0] ?? 0;

  // On a phone the strip is wider than the screen: begin where there is something to choose
  useEffect(() => {
    const bar = strip.current?.children[first] as HTMLElement | undefined;
    if (bar && strip.current) strip.current.scrollLeft = bar.offsetLeft - strip.current.offsetLeft - 24;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only on a new day: moving it while choosing would be annoying
  }, [slots]);

  return (
    <div>
      {/* Chromium lets Tab reach whatever scrolls: this has nothing to offer there */}
      <div ref={strip} tabIndex={-1} aria-hidden="true" className="flex overflow-x-auto pb-3">
        {slots.map((slot, i) => {
          const isFree = slot.freeSeats >= people;
          const isChosen = range !== null && i >= range.start && i < range.end;
          return (
            <button
              key={slot.start}
              type="button"
              tabIndex={-1}
              disabled={!isFree || !choose(slots, range, i, people)}
              onClick={() => onChange(choose(slots, range, i, people))}
              className={`group min-w-11 flex-1 border-y-4 px-[2px] pt-1.5 text-center text-sm disabled:cursor-not-allowed ${isChosen ? "border-ink bg-leaf-bright/30" : "border-transparent"} ${isChosen && i === range.start ? "rounded-l-lg" : ""} ${isChosen && i === range.end - 1 ? "rounded-r-lg" : ""}`}
            >
              <span className={`block font-semibold ${isFree ? "" : "font-normal text-wood-700"}`}>{slot.freeSeats}</span>
              <span className="mt-1 flex h-28 flex-col justify-end overflow-hidden rounded-sm bg-wood-400/45">
                <span
                  className={`block rounded-sm ${isFree ? "bg-leaf group-hover:bg-leaf-bright" : "bg-wood-400"}`}
                  style={{ height: `${(slot.freeSeats / capacity) * 100}%` }}
                />
              </span>
              <span className="mt-1.5 block h-5">{slot.start.slice(3, 5) === "00" || i === 0 ? formatTime(slot.start) : ""}</span>
            </button>
          );
        })}
      </div>
      <div className="mt-4 grid max-w-md grid-cols-2 gap-4">
        <div>
          <label htmlFor="slot-from" className="mb-1.5 block font-semibold">
            Llegada
          </label>
          <select
            id="slot-from"
            className={control}
            value={range?.start ?? ""}
            onChange={(event) => onChange(event.target.value ? choose(slots, null, Number(event.target.value), people) : null)}
          >
            <option value="">Elegí</option>
            {starts.map((start) => (
              <option key={start} value={start}>
                {formatTime(slots[start].start)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="slot-to" className="mb-1.5 block font-semibold">
            Salida
          </label>
          <select
            id="slot-to"
            className={control}
            value={range?.end ?? ""}
            disabled={!range}
            onChange={(event) => range && onChange({ start: range.start, end: Number(event.target.value) })}
          >
            {!range && <option value="">Elegí</option>}
            {ends.map((end) => (
              <option key={end} value={end}>
                {formatTime(slots[end - 1].end)}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
