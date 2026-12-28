import { useState } from "react";
import { control } from "../../components/Field";
import { formatPrice, formatTime, people } from "../../lib/format";
import type { AdminReservation } from "../../types/Admin";

const plain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

const matches = (search: string) => {
  const words = plain(search).split(/\s+/);
  return ({ code, user, workspace }: AdminReservation) => {
    const text = plain([code, user.fullName, user.email, workspace.name].join(" "));
    return words.every((word) => text.includes(word));
  };
};

/** Who comes that day, by time of arrival. */
export default function DayReservations({ reservations }: { reservations: AdminReservation[] }) {
  const [search, setSearch] = useState("");
  const found = reservations.filter(matches(search));
  return (
    <section aria-labelledby="arrivals-title" className="mt-12">
      <h2 id="arrivals-title" className="text-2xl">
        Quiénes vienen
      </h2>
      {reservations.length === 0 ? (
        <p className="mt-3">Nadie reservó para este día.</p>
      ) : (
        <>
          <div className="mt-4 max-w-md">
            <label htmlFor="find" className="mb-1.5 block font-semibold">
              Buscar por persona, código o espacio
            </label>
            <input id="find" type="search" className={control} value={search} onChange={(event) => setSearch(event.target.value)} />
          </div>
          <p role="status" className="mt-3">
            {search.trim() && (found.length ? `${found.length} de ${reservations.length}` : "Nada coincide con esa búsqueda.")}
          </p>
          <ul className="mt-3">
            {found.map((reservation) => (
              <Arrival key={reservation.id} reservation={reservation} />
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

function Arrival({ reservation }: { reservation: AdminReservation }) {
  const { code, user, workspace, startTime, endTime, numberOfPeople, total, status } = reservation;
  const time = (moment: string) => formatTime(moment.split("T")[1]);
  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-5 border-t py-3 sm:grid-cols-[8rem_minmax(0,3fr)_minmax(0,2fr)_5rem] sm:items-center">
      <p className="font-semibold tabular-nums">
        {time(startTime)} a {time(endTime)}
      </p>
      <p className="text-right font-display font-extrabold tracking-wider sm:order-last">{code}</p>
      <div className="col-span-2 min-w-0 break-words sm:col-span-1">
        <h3 className="font-sans text-base font-semibold tracking-normal">{user.fullName}</h3>
        <p className="text-forest-500">{user.email}</p>
      </div>
      <div className="col-span-2 min-w-0 break-words sm:col-span-1">
        <p>{workspace.name}</p>
        <p className="text-forest-500">
          {status === "CANCELLED" ? <strong className="text-danger">Cancelada</strong> : `${people(numberOfPeople)}, ${formatPrice(total)}`}
        </p>
      </div>
    </li>
  );
}
