import { useEffect, useRef } from "react";
import { LuCalendarPlus } from "react-icons/lu";
import { Link, useLocation, useParams } from "react-router";
import { button } from "../../components/buttonStyles";
import PageState from "../../components/PageState";
import Pass from "../../components/Pass";
import { toCalendar } from "../../lib/calendar";
import { useRequest } from "../../lib/useRequest";
import { useTitle } from "../../lib/useTitle";
import { fetchMyReservations } from "../../services/reservations";
import NotFoundPage from "../notFound/NotFoundPage";

export default function PassPage() {
  const { code } = useParams();
  const isNew = (useLocation().state as { isNew?: boolean } | null)?.isNew ?? false;
  const { data, error, reload } = useRequest("mine", fetchMyReservations);
  const title = useRef<HTMLHeadingElement>(null);
  useTitle(`Pase ${code}`);
  const reservation = data?.find((mine) => mine.code === code);

  // After confirming, screen readers must hear that it worked
  useEffect(() => {
    if (isNew && reservation) title.current?.focus();
  }, [isNew, reservation]);

  if (!data) return <PageState error={error} onRetry={reload} />;
  if (!reservation) return <NotFoundPage />;

  return (
    <main className="gutter py-10 sm:py-14">
      <h1 ref={title} tabIndex={-1} className="text-3xl outline-none sm:text-5xl">
        {isNew ? "Listo, tu lugar está reservado" : "Tu reserva"}
      </h1>
      <p className="mt-3 mb-8 text-lg">
        {reservation.cancellable
          ? "Mostrá el código cuando llegues. Podés cancelar hasta que empiece."
          : reservation.status === "CANCELLED"
            ? "Esta reserva está cancelada y sus lugares quedaron libres."
            : "Esta reserva ya empezó o ya pasó."}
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
        <Link to="/espacios" className={button.secondary}>
          Buscar otro espacio
        </Link>
      </div>
    </main>
  );
}
