import { button } from "../../components/buttonStyles";
import Notice from "../../components/Notice";
import Rating, { Stars } from "../../components/Rating";
import { formatInstant } from "../../lib/format";
import { useRequest } from "../../lib/useRequest";
import { fetchReviews } from "../../services/spaces";
import type { Space } from "../../types/Space";

export default function Reviews({ space }: { space: Space }) {
  const { data, error, reload } = useRequest(space.reviews ? String(space.id) : null, (signal) => fetchReviews(space.id, signal));
  return (
    <section aria-labelledby="reviews-title" className="mt-12">
      <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1">
        <h2 id="reviews-title" className="text-2xl sm:text-3xl">
          Lo que dicen quienes fueron
        </h2>
        <p>
          <Rating average={space.rating} count={space.reviews} />
        </p>
      </div>
      {space.reviews === 0 && <p className="mt-3">Solo puede opinar quien reservó y fue. Quizás seas la primera persona.</p>}
      {import.meta.env.VITE_DEMO_ACCOUNTS === "true" && space.reviews > 0 && (
        <p className="mt-2 text-forest-500">Son de las cuentas ficticias de esta demostración, salvo las que escribas vos.</p>
      )}
      {error && (
        <div className="mt-4 grid justify-items-start gap-4">
          <Notice>{error.message}</Notice>
          <button type="button" className={button.secondary} onClick={reload}>
            Probar de nuevo
          </button>
        </div>
      )}
      <ul className="mt-5 grid grid-cols-1 gap-x-10 gap-y-6 md:grid-cols-2">
        {data?.map(({ id, author, rating, comment, createdAt }) => (
          <li key={id} className="border-t pt-4">
            <Stars rating={rating} />
            {comment && <p className="mt-1.5 break-words whitespace-pre-line">{comment}</p>}
            <p className="mt-1.5 text-sm text-forest-500">
              {author}, {formatInstant(createdAt)}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
