import { useState } from "react";
import { LuArmchair, LuCalendarCheck, LuSearch } from "react-icons/lu";
import { Link } from "react-router";
import table from "../../assets/long-table.svg";
import { button } from "../../components/buttonStyles";
import SearchForm from "../../components/SearchForm";
import SeatStrip from "../../components/SeatStrip";
import SpaceGrid from "../../components/SpaceGrid";
import { formatDay, nextOpenDay, spaceNow } from "../../lib/format";
import { useRequest } from "../../lib/useRequest";
import { useTitle } from "../../lib/useTitle";
import { fetchAvailability, searchSpaces } from "../../services/spaces";
import type { Space } from "../../types/Space";

const FEATURED = 3;

const STEPS = [
  { icon: LuSearch, title: "Buscá por ciudad y día", text: "Aparecen solo los espacios que abren ese día y tienen lugar para todo tu grupo." },
  { icon: LuArmchair, title: "Mirá los lugares libres", text: "Cada media hora muestra cuántos asientos quedan, así elegís el momento más tranquilo." },
  { icon: LuCalendarCheck, title: "Reservá por hora", text: "Ves el total antes de confirmar. Si cambian los planes, cancelás hasta que empiece." },
];

export default function HomePage() {
  useTitle("Espacios de coworking por hora");
  const { data, error, reload } = useRequest("featured", (signal) =>
    searchSpaces(new URLSearchParams({ size: String(FEATURED) }), signal),
  );

  return (
    <main>
      <section className="overflow-hidden bg-forest-800 text-white">
        <div className="gutter pt-10 pb-8 sm:pt-16 sm:pb-12">
          <h1 className="max-w-3xl text-4xl sm:text-6xl">Tu lugar para trabajar, por hora</h1>
          <p className="mt-4 mb-7 max-w-xl text-lg text-forest-200">
            Encontrá una mesa para vos o para tu equipo y mirá cuántos lugares quedan antes de salir de casa.
          </p>
          <SearchForm />
        </div>
        {/* Decorative: the free seats, in green, are explained by the text above */}
        <img src={table} alt="" className="block h-56 w-full max-w-none object-cover sm:h-72 lg:h-80" />
      </section>

      <section className="gutter py-14 sm:py-20" aria-labelledby="featured-title">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <h2 id="featured-title" className="text-3xl sm:text-4xl">
            Mesas que podés reservar
          </h2>
          <Link to="/espacios" className={button.secondary}>
            Ver todos{data ? ` (${data.total})` : ""}
          </Link>
        </div>
        <SpaceGrid spaces={data?.items} error={error} onRetry={reload} expected={FEATURED} heading="h3" />
      </section>

      <section id="como-funciona" className="gutter bg-wood-200 py-14 sm:py-20" aria-labelledby="how-title">
        <h2 id="how-title" className="max-w-2xl text-3xl sm:text-4xl">
          Un espacio no está lleno o vacío: tiene lugares
        </h2>
        {data?.items[0] && <DayExample space={data.items[0]} />}
        <ul className="mt-10 grid gap-8 md:grid-cols-3">
          {STEPS.map(({ icon: Icon, title, text }) => (
            <li key={title}>
              <Icon aria-hidden="true" className="mb-3 text-3xl text-forest-700" />
              <h3 className="text-xl">{title}</h3>
              <p className="mt-1.5">{text}</p>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}

/** A real day of a real space of the catalog. Without it, the section still makes sense. */
function DayExample({ space }: { space: Space }) {
  const [day] = useState(() => nextOpenDay(space, spaceNow()));
  const { data: slots } = useRequest(day && `${space.id} ${day}`, (signal) => fetchAvailability(space.id, day!, signal));
  if (!day || !slots?.length) return null;
  return (
    <figure className="mt-8 rounded-xl bg-white p-4 sm:p-7">
      <figcaption className="mb-5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <span className="font-display text-xl font-extrabold">
          {space.name}, {formatDay(day)}
        </span>
        <span>Cuanto más alta la barra verde, más lugares libres</span>
      </figcaption>
      <SeatStrip slots={slots} capacity={space.capacity} />
    </figure>
  );
}
