import { addDays } from "date-fns";
import { useForm } from "react-hook-form";
import { LuSearch } from "react-icons/lu";
import { useNavigate } from "react-router";
import { MAX_DAYS_AHEAD, spaceNow, toDay } from "../lib/format";
import { setOrDelete } from "../lib/params";
import { useRequest } from "../lib/useRequest";
import { fetchCities } from "../services/spaces";
import { button } from "./buttonStyles";
import { control } from "./Field";

interface SearchFields {
  city: string;
  date: string;
  people: string;
}

const label = "mb-1.5 block text-sm font-semibold";

/** Leaves the search in the address of the results page, so it can be shared. */
export default function SearchForm({ initial }: { initial?: URLSearchParams }) {
  const navigate = useNavigate();
  const { data: cities = [] } = useRequest("cities", fetchCities);
  const city = initial?.get("city") ?? "";
  // `values` follows the address without mounting the form again, which would lose the focus
  const { register, handleSubmit } = useForm<SearchFields>({
    values: { city, date: initial?.get("date") ?? "", people: initial?.get("people") ?? "1" },
  });
  const today = spaceNow();
  // Until the list arrives, the city of the address must still be an option
  const options = city && !cities.includes(city) ? [city, ...cities] : cities;

  const search = (fields: SearchFields) => {
    // The other filters stay
    const params = new URLSearchParams(initial);
    params.delete("page");
    setOrDelete(params, "city", fields.city);
    setOrDelete(params, "date", fields.date);
    setOrDelete(params, "people", Number(fields.people) > 1 ? fields.people : "");
    void navigate(`/espacios?${params}`);
  };

  return (
    <form
      role="search"
      onSubmit={(event) => void handleSubmit(search)(event)}
      className="grid items-end gap-4 rounded-xl bg-white p-4 text-ink sm:grid-cols-[1.4fr_1.2fr_.8fr_auto] sm:p-5"
    >
      <div>
        <label htmlFor="search-city" className={label}>
          Ciudad
        </label>
        <select id="search-city" className={control} {...register("city")}>
          <option value="">Todas</option>
          {options.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="search-date" className={label}>
          Día
        </label>
        <input
          id="search-date"
          type="date"
          className={control}
          min={toDay(today)}
          max={toDay(addDays(today, MAX_DAYS_AHEAD))}
          {...register("date")}
        />
      </div>
      <div>
        <label htmlFor="search-people" className={label}>
          Personas
        </label>
        <input id="search-people" type="number" min={1} max={500} required className={control} {...register("people")} />
      </div>
      <button className={button.primary}>
        <LuSearch aria-hidden="true" /> Buscar lugar
      </button>
    </form>
  );
}
