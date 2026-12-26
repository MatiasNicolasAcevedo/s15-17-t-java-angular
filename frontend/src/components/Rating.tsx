import { LuStar } from "react-icons/lu";
import { reviewCount } from "../lib/format";

const oneDecimal = new Intl.NumberFormat("es-AR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

/** «★ 4,5 (2 opiniones)», or that nobody has said anything yet. */
export default function Rating({ average, count }: { average: number | null; count: number }) {
  if (average === null) return <span className="text-forest-500">Sin opiniones todavía</span>;
  return (
    <span className="inline-flex items-center gap-1.5">
      <LuStar aria-hidden="true" className="shrink-0 fill-leaf text-forest-700" />
      <span>
        <strong className="font-semibold">{oneDecimal.format(average)}</strong>
        <span className="sr-only"> de 5</span> ({reviewCount(count)})
      </span>
    </span>
  );
}

/** One person's rating: five stars, as many full as points. */
export function Stars({ rating }: { rating: number }) {
  return (
    <span role="img" aria-label={`${rating} de 5`} className="inline-flex gap-0.5 text-lg">
      {[1, 2, 3, 4, 5].map((point) => (
        <LuStar key={point} className={point <= rating ? "fill-leaf text-forest-700" : "text-forest-500"} />
      ))}
    </span>
  );
}
