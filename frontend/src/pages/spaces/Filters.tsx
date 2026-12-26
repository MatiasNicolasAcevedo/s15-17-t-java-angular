import { useEffect, useRef, useState } from "react";
import { LuSearch, LuSlidersHorizontal } from "react-icons/lu";
import { useSearchParams } from "react-router";
import { button } from "../../components/buttonStyles";
import { control } from "../../components/Field";
import { AMENITIES } from "../../lib/amenities";
import { formatPrice } from "../../lib/format";
import { setOrDelete } from "../../lib/params";
import type { Amenity } from "../../types/Space";

const PRICES = [2500, 3000, 4000, 5000];
const NAMES = ["q", "maxPrice", "amenities"];

/** Each change goes to the address, and from there to the server. */
export default function Filters() {
  const [params, setParams] = useSearchParams();
  const [isOpen, setIsOpen] = useState(false);
  const chosen = params.get("amenities")?.split(",") ?? [];
  const maxPrice = params.get("maxPrice") ?? "";
  const count = chosen.length + (maxPrice ? 1 : 0) + (params.get("q") ? 1 : 0);
  const prices = maxPrice && !PRICES.includes(Number(maxPrice)) ? [Number(maxPrice), ...PRICES] : PRICES;

  const update = (name: string, value: string) => {
    const next = new URLSearchParams(params);
    next.delete("page");
    setOrDelete(next, name, value);
    setParams(next, { preventScrollReset: true });
  };
  // The text follows the address without mounting the field again, which would lose the focus
  const text = useRef<HTMLInputElement>(null);
  const q = params.get("q") ?? "";
  useEffect(() => {
    if (text.current) text.current.value = q;
  }, [q]);

  const clear = () => {
    const next = new URLSearchParams(params);
    [...NAMES, "page"].forEach((name) => next.delete(name));
    setParams(next, { preventScrollReset: true });
    // The button that was pressed goes away
    text.current?.focus();
  };
  const toggle = (amenity: string) =>
    update("amenities", (chosen.includes(amenity) ? chosen.filter((other) => other !== amenity) : [...chosen, amenity]).join(","));

  return (
    <section aria-label="Filtros">
      <button
        type="button"
        className={`${button.secondary} w-full lg:hidden`}
        aria-expanded={isOpen}
        aria-controls="filters"
        onClick={() => setIsOpen(!isOpen)}
      >
        <LuSlidersHorizontal aria-hidden="true" /> Filtros{count > 0 && ` (${count})`}
      </button>
      <div id="filters" className={`${isOpen ? "grid" : "hidden"} gap-6 pt-5 lg:grid lg:pt-0`}>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            update("q", String(new FormData(event.currentTarget).get("q")).trim());
          }}
        >
          <label htmlFor="filter-q" className="mb-1.5 block font-semibold">
            Nombre o descripción
          </label>
          <div className="flex gap-2">
            <input ref={text} id="filter-q" name="q" maxLength={80} defaultValue={q} className={control} />
            <button aria-label="Buscar por texto" className={`${button.secondary} px-3`}>
              <LuSearch aria-hidden="true" />
            </button>
          </div>
        </form>
        <div>
          <label htmlFor="filter-price" className="mb-1.5 block font-semibold">
            Precio por hora
          </label>
          <select id="filter-price" className={control} value={maxPrice} onChange={(event) => update("maxPrice", event.target.value)}>
            <option value="">Cualquiera</option>
            {prices.map((price) => (
              <option key={price} value={price}>
                Hasta {formatPrice(price)}
              </option>
            ))}
          </select>
        </div>
        <fieldset>
          <legend className="mb-1 font-semibold">Tiene que tener</legend>
          <div className="grid sm:grid-cols-2 lg:grid-cols-1">
            {(Object.keys(AMENITIES) as Amenity[]).map((amenity) => {
              const { label, icon: Icon } = AMENITIES[amenity];
              return (
                <label key={amenity} className="flex min-h-11 cursor-pointer items-center gap-2.5">
                  <input
                    type="checkbox"
                    className="size-5 accent-forest-700"
                    checked={chosen.includes(amenity)}
                    onChange={() => toggle(amenity)}
                  />
                  <Icon aria-hidden="true" className="text-forest-700" /> {label}
                </label>
              );
            })}
          </div>
        </fieldset>
        {count > 0 && (
          <button type="button" className={button.secondary} onClick={clear}>
            Quitar filtros
          </button>
        )}
      </div>
    </section>
  );
}
