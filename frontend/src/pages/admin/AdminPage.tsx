import { addDays, isValid, parseISO } from "date-fns";
import { useLayoutEffect, useRef, useState } from "react";
import { LuChevronLeft, LuChevronRight, LuPlus } from "react-icons/lu";
import { Link, useLocation, useSearchParams } from "react-router";
import { button } from "../../components/buttonStyles";
import { control } from "../../components/Field";
import Notice from "../../components/Notice";
import { formatDay, formatTime, people, spaceNow, toDay } from "../../lib/format";
import { peakOf } from "../../lib/occupancy";
import { useRequest } from "../../lib/useRequest";
import { useTitle } from "../../lib/useTitle";
import { fetchDayReservations, fetchDaySpaces } from "../../services/admin";
import type { AdminReservation } from "../../types/Admin";
import DayBoard from "./DayBoard";
import DayReservations from "./DayReservations";

/** How a day is, space by space, and who comes. The day is in the address. */
export default function AdminPage() {
  useTitle("Panel");
  const [params, setParams] = useSearchParams();
  const [today] = useState(() => toDay(spaceNow()));
  const deleted = (useLocation().state as { deleted?: string } | null)?.deleted;
  const asked = params.get("date");
  const day = asked && isValid(parseISO(asked)) ? asked : today;
  const deletedNotice = useRef<HTMLParagraphElement>(null);
  useLayoutEffect(() => deletedNotice.current?.focus(), []);
  const { data, error, reload } = useRequest(day, (signal) =>
    Promise.all([fetchDaySpaces(day, signal), fetchDayReservations(day, signal)]),
  );
  const goTo = (date: string) => setParams({ date }, { replace: true, preventScrollReset: true });
  const step = (days: number) => goTo(toDay(addDays(parseISO(day), days)));

  return (
    <main className="gutter py-10 sm:py-14">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
        <h1 className="text-3xl sm:text-5xl">Panel</h1>
        <Link to="/admin/espacios/nuevo" className={button.primary}>
          <LuPlus aria-hidden="true" /> Agregar espacio
        </Link>
      </div>
      {deleted && (
        <p ref={deletedNotice} tabIndex={-1} role="status" className="mt-5 max-w-xl rounded-lg bg-forest-50 p-4 font-medium outline-none">
          Borraste {deleted}.
        </p>
      )}

      <div className="mt-8 flex flex-wrap items-end gap-3">
        <div>
          <label htmlFor="admin-date" className="mb-1.5 block font-semibold">
            Día
          </label>
          <input id="admin-date" type="date" className={control} value={day} onChange={(event) => event.target.value && goTo(event.target.value)} />
        </div>
        <button type="button" aria-label="Día anterior" className={`${button.secondary} px-3`} onClick={() => step(-1)}>
          <LuChevronLeft aria-hidden="true" className="text-xl" />
        </button>
        <button type="button" aria-label="Día siguiente" className={`${button.secondary} px-3`} onClick={() => step(1)}>
          <LuChevronRight aria-hidden="true" className="text-xl" />
        </button>
        {day !== today && (
          <button type="button" className={button.secondary} onClick={() => goTo(today)}>
            Hoy
          </button>
        )}
      </div>

      <p aria-live="polite" className="mt-6 max-w-3xl text-lg sm:text-xl">
        {data && summary(day, data[1])}
      </p>
      {error && (
        <div className="grid justify-items-start gap-4">
          <Notice>{error.message}</Notice>
          <button type="button" className={button.secondary} onClick={reload}>
            Probar de nuevo
          </button>
        </div>
      )}
      {!data && !error && <div aria-hidden="true" className="mt-6 h-96 animate-pulse rounded-lg bg-forest-50" />}
      {data && (
        <>
          <DayBoard spaces={data[0]} reservations={data[1]} />
          <DayReservations reservations={data[1]} />
        </>
      )}
    </main>
  );
}

function summary(day: string, reservations: AdminReservation[]) {
  const date = formatDay(day);
  const confirmed = reservations.filter(({ status }) => status === "CONFIRMED");
  const peak = peakOf(confirmed);
  if (!peak) return `El ${date} no hay reservas.`;
  const count = confirmed.length === 1 ? "1 reserva" : `${confirmed.length} reservas`;
  const guests = people(confirmed.reduce((sum, { numberOfPeople }) => sum + numberOfPeople, 0));
  return `El ${date} hay ${count} para ${guests}. El momento con más gente es a las ${formatTime(peak.time)}, con ${people(peak.taken)} a la vez.`;
}
