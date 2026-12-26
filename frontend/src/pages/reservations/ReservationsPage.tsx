import { useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { button } from "../../components/buttonStyles";
import CancelReservation from "../../components/CancelReservation";
import PageState from "../../components/PageState";
import Pass from "../../components/Pass";
import Picture from "../../components/Picture";
import { Stars } from "../../components/Rating";
import { formatDay, formatPrice, formatTime, people } from "../../lib/format";
import { useRequest } from "../../lib/useRequest";
import { useTitle } from "../../lib/useTitle";
import { fetchMyReservations } from "../../services/reservations";
import type { Reservation } from "../../types/Space";

export default function ReservationsPage() {
  useTitle("Mis reservas");
  const { data, error, reload } = useRequest("mine", fetchMyReservations);
  const [cancelled, setCancelled] = useState(false);
  const message = useRef<HTMLParagraphElement>(null);

  useLayoutEffect(() => {
    if (cancelled && data) message.current?.focus();
  }, [cancelled, data]);

  if (!data) return <PageState error={error} onRetry={reload} />;

  // They come with the latest first
  const ahead = data.filter((reservation) => reservation.cancellable).reverse();
  const past = data.filter(({ status, cancellable }) => status === "CONFIRMED" && !cancellable);
  const dropped = data.filter(({ status }) => status === "CANCELLED");
  const [next, ...later] = ahead;

  return (
    <main className="gutter py-10 sm:py-14">
      <h1 className="text-3xl sm:text-5xl">Mis reservas</h1>
      {cancelled && (
        <p ref={message} tabIndex={-1} role="status" className="mt-5 max-w-xl rounded-lg bg-forest-50 p-4 font-medium outline-none">
          Cancelaste la reserva. Sus lugares ya están libres.
        </p>
      )}
      {next ? (
        <section aria-labelledby="next" className="mt-8 max-w-4xl">
          <h2 id="next" className="mb-4 text-2xl">
            La próxima
          </h2>
          <Pass reservation={next} />
          <CancelReservation
            key={next.id}
            reservation={next}
            onChange={() => {
              setCancelled(true);
              reload();
            }}
          />
        </section>
      ) : (
        <div className="mt-8 grid max-w-4xl justify-items-start gap-5 rounded-2xl bg-wood-200 p-6 sm:p-8">
          <p className="text-lg">No tenés reservas por venir. ¿Dónde trabajás esta semana?</p>
          <Link to="/espacios" className={button.primary}>
            Buscar lugar
          </Link>
        </div>
      )}
      <Group title="Después" reservations={later} />
      <Group title="Ya fuiste" reservations={past} />
      <Group title="Canceladas" reservations={dropped} />
    </main>
  );
}

function Group({ title, reservations }: { title: string; reservations: Reservation[] }) {
  if (!reservations.length) return null;
  return (
    <section className="mt-10 max-w-4xl">
      <h2 className="mb-2 text-2xl">{title}</h2>
      <ul>
        {reservations.map(({ id, code, workspace, startTime, endTime, numberOfPeople, total, reviewable, review }) => {
          const [day, from] = startTime.split("T");
          return (
            <li key={id} className="relative flex items-center gap-4 border-b py-4 hover:bg-forest-50">
              <Picture path={workspace.image} alt="" className="aspect-4/3 w-20 shrink-0 rounded-md sm:w-28" />
              <div className="min-w-0 flex-1">
                <h3 className="text-lg">
                  {/* The whole row is the link */}
                  <Link to={`/reservas/${code}`} className="after:absolute after:inset-0">
                    {workspace.name}
                  </Link>
                </h3>
                <p>
                  {formatDay(day)}, {formatTime(from)} a {formatTime(endTime.split("T")[1])}
                </p>
                <p className="text-forest-500">
                  {people(numberOfPeople)}, {formatPrice(total)}
                </p>
                {reviewable && <p className="mt-1 font-semibold underline underline-offset-4">Contá cómo te fue</p>}
                {review && <Stars rating={review.rating} />}
              </div>
              <span className="hidden font-display font-extrabold tracking-wider sm:block">{code}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
