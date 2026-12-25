import { useSearchParams } from "react-router";
import SearchForm from "../../components/SearchForm";
import SpaceGrid from "../../components/SpaceGrid";
import { useRequest } from "../../lib/useRequest";
import { useTitle } from "../../lib/useTitle";
import { searchSpaces } from "../../services/spaces";

const SIZE = "50";

const title = (total: number | undefined, hasDay: boolean) => {
  if (total === undefined) return "Espacios";
  if (total === 0) return "No hay lugares para esa búsqueda";
  return `${total} ${total === 1 ? "espacio" : "espacios"}${hasDay ? " con lugar" : ""}`;
};

/** T-024 adds the rest of the filters and the pages. */
export default function SpacesPage() {
  useTitle("Espacios");
  const [params] = useSearchParams();
  const key = params.toString();
  const { data, error, reload } = useRequest(key, (signal) => {
    const search = new URLSearchParams(params);
    search.set("size", SIZE);
    return searchSpaces(search, signal);
  });
  const total = data?.total;

  return (
    <main>
      <div className="gutter bg-forest-800 py-6">
        <SearchForm key={key} initial={params} />
      </div>
      <div className="gutter py-10">
        <h1 className="mb-7 text-3xl sm:text-4xl" aria-live="polite">
          {title(total, params.has("date"))}
        </h1>
        {total === 0 ? (
          <p>Probá con otro día, con menos personas o en todas las ciudades.</p>
        ) : (
          <SpaceGrid spaces={data?.items} error={error} onRetry={reload} expected={6} heading="h2" />
        )}
      </div>
    </main>
  );
}
