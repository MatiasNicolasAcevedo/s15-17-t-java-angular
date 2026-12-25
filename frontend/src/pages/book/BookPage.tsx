import { useState } from "react";
import { Link, Navigate, useNavigate, useParams, useSearchParams } from "react-router";
import { button } from "../../components/buttonStyles";
import Notice from "../../components/Notice";
import PageState from "../../components/PageState";
import { formatHours, readBooking, totalPrice } from "../../lib/booking";
import { formatDay, formatPrice, formatTime, people as peopleText } from "../../lib/format";
import { useRequest } from "../../lib/useRequest";
import { useTitle } from "../../lib/useTitle";
import { ApiError } from "../../services/http";
import { createReservation } from "../../services/reservations";
import { fetchSpace } from "../../services/spaces";
import NotFoundPage from "../notFound/NotFoundPage";

/** The last look before booking. */
export default function BookPage() {
  useTitle("Confirmar reserva");
  const { id = "" } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const booking = readBooking(params);
  const { data: space, error, reload } = useRequest(id, (signal) => fetchSpace(id, signal));
  const [sending, setSending] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  if (!booking) return <Navigate to={`/espacios/${id}`} replace />;
  if (error?.status === 404) return <NotFoundPage />;
  if (!space) return <PageState error={error} onRetry={reload} />;

  const { date, from, to, people } = booking;
  const back = `/espacios/${id}?${new URLSearchParams({ date, people: String(people) })}`;

  const confirm = async () => {
    setSending(true);
    setProblem(null);
    try {
      const { code } = await createReservation({
        workspaceId: space.id,
        startTime: `${date}T${from}`,
        endTime: `${date}T${to}`,
        numberOfPeople: people,
      });
      await navigate(`/reservas/${code}`, { replace: true, state: { isNew: true } });
    } catch (failure) {
      const known = failure instanceof ApiError ? failure : new ApiError(-1, "No pudimos reservar. Probá de nuevo.");
      // Someone took the seats, or the time went by: go back to a fresh strip
      if (known.status === 409 || known.status === 400) await navigate(back, { state: { problem: known.message } });
      else setProblem(known.message);
      setSending(false);
    }
  };

  const rows = [
    { name: "Día", value: formatDay(date) },
    { name: "Horario", value: `${formatTime(from)} a ${formatTime(to)} (${formatHours(from, to)})` },
    { name: "Personas", value: String(people) },
    { name: "Dirección", value: `${space.address}, ${space.city}` },
    { name: "Precio", value: `${formatPrice(space.hourlyPrice)} por hora y persona` },
  ];

  return (
    <main className="gutter py-10 sm:py-14">
      <h1 className="text-3xl sm:text-4xl">Revisá tu reserva</h1>
      <div className="mt-7 grid gap-8 lg:grid-cols-[3fr_2fr] lg:gap-12">
        <div>
          <h2 className="text-2xl">{space.name}</h2>
          <dl className="mt-4 border-t">
            {rows.map(({ name, value }) => (
              <div key={name} className="flex flex-wrap justify-between gap-x-6 border-b py-3">
                <dt>{name}</dt>
                <dd className="font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 flex items-baseline justify-between gap-4">
            <span className="text-lg">Total para {peopleText(people)}</span>
            <strong className="font-display text-4xl font-extrabold">{formatPrice(totalPrice(space.hourlyPrice, booking))}</strong>
          </p>
        </div>
        <div className="grid content-start gap-4 rounded-xl bg-wood-200 p-5 sm:p-7">
          <h2 className="text-xl">El pago es simulado</h2>
          <p>
            WoodWork es una demostración: no te pedimos datos de tarjeta ni se cobra nada. La reserva sí queda guardada y ocupa
            sus lugares.
          </p>
          {problem && <Notice>{problem}</Notice>}
          <button type="button" className={button.primary} disabled={sending} onClick={() => void confirm()}>
            {sending ? "Reservando…" : "Confirmar reserva"}
          </button>
          <Link to={`${back}&from=${from}&to=${to}`} className={`${button.secondary} bg-white`}>
            Cambiar el horario
          </Link>
          <p className="text-sm">Podés cancelar hasta que empiece.</p>
        </div>
      </div>
    </main>
  );
}
