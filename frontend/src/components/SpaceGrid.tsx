import { Link } from "react-router";
import type { ApiError } from "../services/http";
import type { Space } from "../types/Space";
import { button } from "./buttonStyles";
import Notice from "./Notice";
import SpaceCard, { SpaceCardSkeleton } from "./SpaceCard";

interface SpaceGridProps {
  spaces?: Space[];
  error?: ApiError;
  onRetry: () => void;
  /** How many places to hold while it loads. */
  expected: number;
  /** The level of the names, one below the title of the section. */
  heading: "h2" | "h3";
  search?: string;
}

export default function SpaceGrid({ spaces, error, onRetry, expected, heading, search }: SpaceGridProps) {
  if (error)
    return (
      <div className="flex flex-col items-start gap-4">
        <Notice>{error.message}</Notice>
        {error.status === 400 ? (
          // The same address would fail again
          <Link to="/espacios" className={button.secondary}>
            Ver todos los espacios
          </Link>
        ) : (
          <button type="button" className={button.secondary} onClick={onRetry}>
            Probar de nuevo
          </button>
        )}
      </div>
    );
  return (
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3" aria-busy={!spaces}>
      {spaces
        ? spaces.map((space) => <SpaceCard key={space.id} space={space} heading={heading} search={search} />)
        : Array.from({ length: expected }, (_, i) => <SpaceCardSkeleton key={i} />)}
    </div>
  );
}
