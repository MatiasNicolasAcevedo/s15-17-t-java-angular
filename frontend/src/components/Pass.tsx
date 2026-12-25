import { formatDay, formatPrice, formatTime } from "../lib/format";
import type { Reservation } from "../types/Space";

/** The ticket that the person shows when they arrive. */
export default function Pass({ reservation }: { reservation: Reservation }) {
  const { code, workspace, startTime, endTime, numberOfPeople, total, status } = reservation;
  const [day, from] = startTime.split("T");
  const to = endTime.split("T")[1];
  const isCancelled = status === "CANCELLED";
  const facts = [
    { name: "Día", value: formatDay(day) },
    { name: "Horario", value: `${formatTime(from)} a ${formatTime(to)}` },
    { name: "Personas", value: String(numberOfPeople) },
    { name: "Total (simulado)", value: formatPrice(total) },
  ];
  return (
    <article aria-label={`Pase ${code}`} className="grid overflow-hidden rounded-2xl bg-wood-200 md:grid-cols-[1fr_17rem]">
      <div className="p-5 sm:p-8">
        <h2 className="text-3xl">{workspace.name}</h2>
        <p className="mt-1">
          {workspace.address}, {workspace.city}
        </p>
        <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4">
          {facts.map(({ name, value }) => (
            <div key={name}>
              <dt className="text-sm">{name}</dt>
              <dd className="text-lg font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
      {/* The stub, with the notches of a ticket on the fold */}
      <div className="relative flex flex-col items-center justify-center gap-1 border-t-2 border-dashed border-wood-700 bg-forest-800 p-6 text-white before:absolute before:-top-3 before:-left-3 before:size-6 before:rounded-full before:bg-white after:absolute after:-top-3 after:-right-3 after:size-6 after:rounded-full after:bg-white md:border-t-0 md:border-l-2 md:after:top-auto md:after:right-auto md:after:-bottom-3 md:after:-left-3">
        <span className="text-forest-200">{isCancelled ? "Pase cancelado" : "Tu pase"}</span>
        <strong className={`font-display text-4xl font-extrabold tracking-widest ${isCancelled ? "line-through" : ""}`}>{code}</strong>
      </div>
    </article>
  );
}
