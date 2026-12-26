import { Link } from "react-router";
import { formatTime } from "../../lib/format";
import { busiest, dayAxis, occupancy } from "../../lib/occupancy";
import type { AdminSpace } from "../../types/Admin";

const row = "sm:grid sm:grid-cols-[11rem_minmax(0,1fr)_4rem] sm:items-center sm:gap-x-5";
const strip = "flex gap-px sm:gap-0.5";

/** One strip for each space, all with the same hours: what is taken grows over what is free. */
export default function DayBoard({ spaces }: { spaces: AdminSpace[] }) {
  const axis = dayAxis(spaces);
  return (
    <section aria-labelledby="board-title" className="mt-8">
      <h2 id="board-title" className="text-2xl">
        Ocupación por espacio
      </h2>
      <p aria-hidden="true" className="mt-2 flex flex-wrap gap-x-5 text-sm">
        <span className="flex items-center gap-2">
          <span className="size-3.5 rounded-sm bg-wood-700" /> Lugares tomados
        </span>
        <span className="flex items-center gap-2">
          <span className="size-3.5 rounded-sm bg-leaf" /> Lugares libres
        </span>
      </p>
      <div aria-hidden="true" className={`${row} mt-4 text-sm`}>
        <div className={`${strip} sm:col-start-2`}>
          {axis.map((time, i) => (
            <span key={time} className="w-0 flex-1 whitespace-nowrap">
              {time.endsWith("00") && Number(time.slice(0, 2)) % 2 === 0 && i < axis.length - 2 ? formatTime(time) : ""}
            </span>
          ))}
        </div>
      </div>
      <ul>
        {spaces.map((space) => (
          <Row key={space.id} space={space} axis={axis} />
        ))}
      </ul>
    </section>
  );
}

function Row({ space, axis }: { space: AdminSpace; axis: string[] }) {
  const { id, name, slots, capacity, hidden } = space;
  const isOpen = slots.length > 0;
  return (
    <li className={`${row} border-t py-3`}>
      <div className="mb-1.5 flex items-baseline justify-between gap-3 sm:mb-0 sm:block">
        <h3 className="min-w-0 text-base font-bold break-words">
          <Link to={`/admin/espacios/${id}`} className="inline-block py-1 underline underline-offset-4">
            {name}
          </Link>
        </h3>
        {hidden && <span className="text-sm font-semibold">Oculto</span>}
        {isOpen && (
          <span aria-hidden="true" className="ml-auto font-semibold tabular-nums sm:hidden">
            {occupancy(space)} %
          </span>
        )}
      </div>
      {isOpen ? (
        <>
          <div role="img" aria-label={describe(space)} className={`${strip} h-11 items-stretch`}>
            {axis.map((time) => {
              const slot = slots.find(({ start }) => start.startsWith(time));
              return (
                <span key={time} className={`flex flex-1 flex-col justify-end overflow-hidden rounded-xs ${slot ? "bg-leaf" : ""}`}>
                  {slot && <span className="bg-wood-700" style={{ height: `${(slot.takenSeats / capacity) * 100}%` }} />}
                </span>
              );
            })}
          </div>
          <span aria-hidden="true" className="hidden text-right font-semibold tabular-nums sm:block">
            {occupancy(space)} %
          </span>
        </>
      ) : (
        <p className="text-forest-500">No abre este día.</p>
      )}
    </li>
  );
}

function describe({ slots, capacity, ...space }: AdminSpace) {
  const peak = busiest(slots);
  const share = `${occupancy({ slots, capacity, ...space })} % ocupado.`;
  return peak.takenSeats
    ? `${share} El momento más lleno es a las ${formatTime(peak.start)}, con ${peak.takenSeats} de ${capacity} lugares tomados.`
    : share;
}
