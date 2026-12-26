import { useLayoutEffect, useRef, useState } from "react";
import { LuCalendarPlus } from "react-icons/lu";
import { Link, useLocation, useParams } from "react-router";
import { button } from "../../components/buttonStyles";
import CancelReservation from "../../components/CancelReservation";
import PageState from "../../components/PageState";
import Pass from "../../components/Pass";
import { Stars } from "../../components/Rating";
import { toCalendar } from "../../lib/calendar";
import { useRequest } from "../../lib/useRequest";
import { useTitle } from "../../lib/useTitle";
import { fetchMyReservations } from "../../services/reservations";
import NotFoundPage from "../notFound/NotFoundPage";
import ReviewForm from "./ReviewForm";

const TITLES = {
  isNew: "Listo, tu lugar está reservado",
  cancelled: "Cancelaste tu reserva",
  reviewed: "Gracias por tu opinión",
  other: "Tu reserva",
};

export default function PassPage() {
  const { code } = useParams();
  const isNew = (useLocation().state as { isNew?: boolean } | null)?.isNew ?? false;
  const { data, error, reload } = useRequest("mine", fetchMyReservations);
  const title = useRef<HTMLHeadingElement>(null);
  useTitle(`Pase ${code}`);
  const reservation = data?.find((mine) => mine.code === code);

  // After booking, cancelling or reviewing, screen readers must hear that it worked
  const [done, setDone] = useState<"cancelled" | "reviewed" | null>(null);
  useLayoutEffect(() => {
    if ((isNew || done) && reservation) title.current?.focus();
  }, [isNew, done, reservation]);

  if (!data) return <PageState error={error} onRetry={reload} />;
  if (!reservation) return <NotFoundPage />;

  return (
    <main className="gutter py-10 sm:py-14">
      <h1 ref={title} tabIndex={-1} className="text-3xl outline-none sm:text-5xl">
        {TITLES[done ?? (isNew ? "isNew" : "other")]}
      </h1>
      <p className="mt-3 mb-8 text-lg">
        {reservation.cancellable
          ? "Mostrá el código cuando llegues. Podés cancelar hasta que empiece."
          : reservation.status === "CANCELLED"
            ? "Esta reserva está cancelada y sus lugares quedaron libres."
            : reservation.reviewable || reservation.review
              ? "Ya fuiste. Este es el pase que usaste."
              : "Esta reserva ya empezó."}
      </p>
      <div className="max-w-4xl">
        <Pass reservation={reservation} />
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        {reservation.cancellable && (
          <a
            className={button.primary}
            download={`woodwork-${reservation.code}.ics`}
            href={`data:text/calendar;charset=utf-8,${encodeURIComponent(toCalendar(reservation))}`}
          >
            <LuCalendarPlus aria-hidden="true" /> Agregar al calendario
          </a>
        )}
        <Link to="/reservas" className={button.secondary}>
          Ver mis reservas
        </Link>
      </div>
      {reservation.cancellable && (
        <CancelReservation
          reservation={reservation}
          onChange={() => {
            setDone("cancelled");
            reload();
          }}
        />
      )}
      {reservation.reviewable && (
        <ReviewForm
          reservation={reservation}
          onSent={() => {
            setDone("reviewed");
            reload();
          }}
        />
      )}
      {reservation.review && (
        <section aria-labelledby="mine" className="mt-10 max-w-xl">
          <h2 id="mine" className="mb-2 text-2xl">
            Tu opinión
          </h2>
          <Stars rating={reservation.review.rating} />
          {reservation.review.comment && <p className="mt-1.5 break-words whitespace-pre-line">{reservation.review.comment}</p>}
          <Link to={`/espacios/${reservation.workspace.id}`} className="mt-3 inline-block underline underline-offset-4">
            Ver {reservation.workspace.name}
          </Link>
        </section>
      )}
    </main>
  );
}
