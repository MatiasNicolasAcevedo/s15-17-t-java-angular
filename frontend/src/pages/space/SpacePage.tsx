import { LuArrowLeft, LuClock, LuMapPin, LuUsers } from "react-icons/lu";
import { Link, useParams, useSearchParams } from "react-router";
import PageState from "../../components/PageState";
import Picture from "../../components/Picture";
import Rating from "../../components/Rating";
import { AMENITIES } from "../../lib/amenities";
import { formatOpenDays, formatTime, seats } from "../../lib/format";
import { useRequest } from "../../lib/useRequest";
import { useTitle } from "../../lib/useTitle";
import { fetchSpace } from "../../services/spaces";
import NotFoundPage from "../notFound/NotFoundPage";
import BookingPanel from "./BookingPanel";
import Reviews from "./Reviews";

export default function SpacePage() {
  const { id = "" } = useParams();
  const [params] = useSearchParams();
  const { data: space, error, reload } = useRequest(id, (signal) => fetchSpace(id, signal));
  useTitle(space?.name ?? "Espacio");

  if (error && (error.status === 404 || error.status === 400)) return <NotFoundPage />;
  if (!space) return <PageState error={error} onRetry={reload} />;

  const search = new URLSearchParams({ city: space.city });
  for (const name of ["date", "people"]) if (params.get(name)) search.set(name, params.get(name)!);
  const facts = [
    { icon: LuMapPin, text: `${space.address}, ${space.city}` },
    { icon: LuClock, text: `Abre ${formatOpenDays(space.openDays)}, de ${formatTime(space.openingTime)} a ${formatTime(space.closingTime)}` },
    { icon: LuUsers, text: seats(space.capacity) },
  ];

  return (
    <main className="gutter pt-5 pb-16">
      <Link to={`/espacios?${search}`} className="inline-flex min-h-11 wrap-anywhere items-center gap-2 font-medium underline underline-offset-4">
        <LuArrowLeft aria-hidden="true" /> Espacios en {space.city}
      </Link>
      <h1 className="mt-2 text-4xl wrap-anywhere sm:text-5xl">{space.name}</h1>
      <ul className="mt-4 mb-6 flex flex-wrap gap-x-7 gap-y-2">
        {facts.map(({ icon: Icon, text }) => (
          <li key={text} className="flex items-start gap-2 wrap-anywhere">
            <Icon aria-hidden="true" className="mt-1 shrink-0 text-forest-700" /> {text}
          </li>
        ))}
        <li>
          <Rating average={space.rating} count={space.reviews} />
        </li>
      </ul>

      <div className="mb-8 grid items-start gap-6 lg:grid-cols-[3fr_2fr] lg:gap-10">
        <Picture path={space.images[0]} alt={`${space.name} por dentro`} className="aspect-4/3 w-full rounded-xl" />
        <div>
          <p className="text-lg wrap-anywhere">{space.description}</p>
          <h2 className="mt-7 mb-3 text-xl">Qué incluye</h2>
          <ul className="grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
            {space.amenities.map((amenity) => {
              const { label, icon: Icon } = AMENITIES[amenity];
              return (
                <li key={amenity} className="flex items-center gap-2.5">
                  <Icon aria-hidden="true" className="text-xl text-forest-700" /> {label}
                </li>
              );
            })}
          </ul>
          {space.images[1] && (
            <Picture path={space.images[1]} alt="" className="mt-7 hidden aspect-2/1 w-full rounded-xl lg:block" />
          )}
        </div>
      </div>

      {space.hidden ? (
        <p className="rounded-xl bg-wood-200 p-5 text-lg sm:p-6">
          Este espacio ya no recibe reservas. Si ya tenías una, sigue en pie.
        </p>
      ) : (
        <BookingPanel space={space} />
      )}
      <Reviews space={space} />
    </main>
  );
}
