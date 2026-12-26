import { addDays } from "date-fns";
import { useLayoutEffect, useRef, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router";
import { button } from "../../components/buttonStyles";
import { control } from "../../components/Field";
import Notice from "../../components/Notice";
import { formatHours, readPeople, totalPrice } from "../../lib/booking";
import { firstBookableDay, formatDay, formatPrice, MAX_DAYS_AHEAD, nextOpenDay, people as peopleText, spaceNow, toDay } from "../../lib/format";
import { setOrDelete } from "../../lib/params";
import { arrivals, fromTimes, isValid, toTimes, type Range } from "../../lib/slots";
import { useRequest } from "../../lib/useRequest";
import { fetchAvailability } from "../../services/spaces";
import type { Space } from "../../types/Space";
import SlotPicker from "./SlotPicker";

/** Day, people and time. Everything chosen is in the address. */
export default function BookingPanel({ space }: { space: Space }) {
  const [params, setParams] = useSearchParams();
  const [now] = useState(spaceNow);
  const refused = (useLocation().state as { problem?: string } | null)?.problem;
  const [problem, setProblem] = useState(refused);
  const explanation = useRef<HTMLDivElement>(null);

  // Coming back from a refused booking, the reason must be in sight. Reloading does not repeat it
  useLayoutEffect(() => {
    if (!refused) return;
    explanation.current?.scrollIntoView();
    explanation.current?.focus({ preventScroll: true });
    setParams(params, { replace: true, state: null, preventScrollReset: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only on arrival
  }, []);

  const day = params.get("date") ?? firstBookableDay(space, now) ?? toDay(now);
  const lastDay = toDay(addDays(now, MAX_DAYS_AHEAD));
  const asked = readPeople(params);
  const people = Math.min(asked, space.capacity);
  const { data: slots, error, reload } = useRequest(`${space.id} ${day}`, (signal) => fetchAvailability(space.id, day, signal));

  const requested = slots ? fromTimes(slots, params.get("from"), params.get("to")) : null;
  const range = slots && requested && isValid(slots, requested, people) ? requested : null;
  const times = slots && range && toTimes(slots, range);

  const update = (changes: Record<string, string>) => {
    setProblem(undefined);
    const next = new URLSearchParams(params);
    next.set("date", day);
    next.set("people", String(people));
    Object.entries(changes).forEach(([name, value]) => setOrDelete(next, name, value));
    setParams(next, { replace: true, preventScrollReset: true });
  };
  const dayField = useRef<HTMLInputElement>(null);
  const goToDay = (date: string) => {
    update({ date });
    // The button that was pressed goes away
    dayField.current?.focus();
  };
  const choose = (next: Range | null) => update(slots && next ? toTimes(slots, next) : { from: "", to: "" });

  return (
    <section id="reservar" aria-labelledby="book-title" className="min-w-0 rounded-xl border-2 border-forest-200 p-4 sm:p-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
        <h2 id="book-title" className="text-2xl sm:text-3xl">
          Elegí tu horario
        </h2>
        <div className="grid w-full grid-cols-[3fr_2fr] gap-4 sm:w-96">
          <div>
            <label htmlFor="book-date" className="mb-1.5 block font-semibold">
              Día
            </label>
            <input
              ref={dayField}
              id="book-date"
              type="date"
              className={control}
              value={day}
              min={toDay(now)}
              max={lastDay}
              onChange={(event) => event.target.value && update({ date: event.target.value })}
            />
          </div>
          <div>
            <label htmlFor="book-people" className="mb-1.5 block font-semibold">
              Personas
            </label>
            <select id="book-people" className={control} value={people} onChange={(event) => update({ people: event.target.value })}>
              {Array.from({ length: space.capacity }, (_, i) => (
                <option key={i + 1}>{i + 1}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
        {problem && (
          <div ref={explanation} tabIndex={-1} className="scroll-mt-28 outline-none">
            <Notice>{problem}</Notice>
          </div>
        )}
        {asked > space.capacity && <Notice>Este espacio tiene {space.capacity} lugares: no entran {asked} personas.</Notice>}
        {requested && !range && !problem && (
          <Notice>Ese horario no tiene lugar para {peopleText(people)}. Elegí otro en la franja.</Notice>
        )}
        {error && (
          <>
            <Notice>{error.message}</Notice>
            <button type="button" className={`${button.secondary} justify-self-start`} onClick={reload}>
              Probar de nuevo
            </button>
          </>
        )}
        {!slots && !error && <div aria-hidden="true" className="h-64 animate-pulse rounded-lg bg-forest-50" />}
        {slots && arrivals(slots, people).length === 0 && (
          <NoRoom space={space} day={day} lastDay={lastDay} isClosed={slots.length === 0} people={people} onDay={goToDay} />
        )}
        {slots && slots.length > 0 && (
          <>
            <p>
              Cada barra es media hora y muestra los lugares libres. Tocá cuándo llegás y después cuándo te vas: la reserva
              más corta es de una hora.
            </p>
            <SlotPicker slots={slots} capacity={space.capacity} people={people} range={range} onChange={choose} />
          </>
        )}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t pt-5" aria-live="polite">
        {times ? (
          <>
            <p>
              <strong className="font-display text-3xl font-extrabold">
                {formatPrice(totalPrice(space.hourlyPrice, { date: day, people, ...times }))}
              </strong>
              <span className="block">
                {formatHours(times.from, times.to)} para {peopleText(people)}, el {formatDay(day)}
              </span>
            </p>
            <Link
              to={`/espacios/${space.id}/reservar?${new URLSearchParams({ date: day, people: String(people), ...times })}`}
              className={`${button.primary} w-full sm:w-auto`}
            >
              Continuar
            </Link>
          </>
        ) : (
          <p>
            <strong className="font-display text-xl font-extrabold">{formatPrice(space.hourlyPrice)}</strong> por hora y persona. El
            total aparece cuando elegís el horario.
          </p>
        )}
      </div>
    </section>
  );
}

interface NoRoomProps {
  space: Space;
  day: string;
  /** Further ahead nothing can be booked. */
  lastDay: string;
  isClosed: boolean;
  people: number;
  onDay: (day: string) => void;
}

function NoRoom({ space, day, lastDay, isClosed, people, onDay }: NoRoomProps) {
  const next = nextOpenDay(space, new Date(`${day}T12:00`));
  return (
    <div className="flex flex-wrap items-center gap-4 rounded-lg bg-wood-200 p-4">
      <p>
        {isClosed ? `El ${formatDay(day)} está cerrado.` : `El ${formatDay(day)} ya no hay una hora seguida con lugar para ${peopleText(people)}.`}
      </p>
      {next && next <= lastDay && (
        <button type="button" className={button.secondary} onClick={() => onDay(next)}>
          Ver el {formatDay(next)}
        </button>
      )}
    </div>
  );
}
