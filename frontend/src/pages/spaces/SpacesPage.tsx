import { Link, useSearchParams } from "react-router";
import { button } from "../../components/buttonStyles";
import SearchForm from "../../components/SearchForm";
import SpaceGrid from "../../components/SpaceGrid";
import { formatDay } from "../../lib/format";
import { useRequest } from "../../lib/useRequest";
import { useTitle } from "../../lib/useTitle";
import { searchSpaces } from "../../services/spaces";
import Filters from "./Filters";

const title = (total: number | undefined, day: string | null) => {
  if (total === undefined) return "Espacios";
  if (total === 0) return "No hay lugares para esa búsqueda";
  return `${total} ${total === 1 ? "espacio" : "espacios"}${day ? ` con lugar el ${formatDay(day)}` : ""}`;
};

export default function SpacesPage() {
  useTitle("Espacios");
  const [params] = useSearchParams();
  const key = params.toString();
  const { data, error, reload } = useRequest(key, (signal) => searchSpaces(params, signal));

  // A space opens on the day and for the people of the search
  const visit = new URLSearchParams();
  for (const name of ["date", "people"]) if (params.get(name)) visit.set(name, params.get(name)!);

  return (
    <main>
      <div className="gutter bg-forest-800 py-6">
        <SearchForm key={key} initial={params} />
      </div>
      <div className="gutter grid gap-x-10 gap-y-7 py-10 lg:grid-cols-[15rem_1fr]">
        <h1 className="text-3xl sm:text-4xl lg:col-span-2" aria-live="polite">
          {title(data?.total, data ? params.get("date") : null)}
        </h1>
        <Filters />
        <div>
          {data?.total === 0 ? (
            <div className="grid justify-items-start gap-4">
              <p>Probá con otro día, con menos personas o con menos filtros.</p>
              <Link to="/espacios" className={button.secondary}>
                Ver todos los espacios
              </Link>
            </div>
          ) : (
            <SpaceGrid spaces={data?.items} error={error} onRetry={reload} expected={6} heading="h2" search={visit.toString()} />
          )}
          {data && data.total > data.size && <Pages params={params} page={data.page} last={Math.ceil(data.total / data.size) - 1} />}
        </div>
      </div>
    </main>
  );
}

function Pages({ params, page, last }: { params: URLSearchParams; page: number; last: number }) {
  const to = (target: number) => {
    const next = new URLSearchParams(params);
    next.set("page", String(target));
    return `?${next}`;
  };
  return (
    <nav aria-label="Páginas" className="mt-8 flex items-center justify-between gap-4">
      <span className="min-w-28">
        {page > 0 && (
          <Link to={to(page - 1)} className={button.secondary}>
            Anterior
          </Link>
        )}
      </span>
      <span>
        Página {page + 1} de {last + 1}
      </span>
      <span className="min-w-28 text-right">
        {page < last && (
          <Link to={to(page + 1)} className={button.secondary}>
            Siguiente
          </Link>
        )}
      </span>
    </nav>
  );
}
