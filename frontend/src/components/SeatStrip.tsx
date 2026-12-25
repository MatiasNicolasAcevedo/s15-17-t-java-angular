import { formatTime, seats } from "../lib/format";
import type { Slot } from "../types/Space";

/** Free seats every half hour: the higher the bar, the more room. */
export default function SeatStrip({ slots, capacity }: { slots: Slot[]; capacity: number }) {
  const least = slots.reduce((a, b) => (b.freeSeats < a.freeSeats ? b : a));
  const summary = `Lugares libres de ${formatTime(slots[0].start)} a ${formatTime(slots[slots.length - 1].end)}. El momento con menos lugar es a las ${formatTime(least.start)}: ${seats(least.freeSeats)} de ${capacity}.`;
  return (
    <div role="img" aria-label={summary}>
      <div className="flex h-36 items-stretch gap-[3px] sm:gap-1.5">
        {slots.map(({ start, freeSeats }) => (
          <div key={start} className="flex flex-1 flex-col justify-end overflow-hidden rounded-sm bg-wood-400/45">
            <div className="rounded-sm bg-leaf" style={{ height: `${(freeSeats / capacity) * 100}%` }} />
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-[3px] text-sm sm:gap-1.5">
        {slots.map(({ start }, i) => (
          <span key={start} className="w-0 flex-1 whitespace-nowrap">
            {i % 4 === 0 && i < slots.length - 2 ? formatTime(start) : ""}
          </span>
        ))}
      </div>
    </div>
  );
}
