import { Link } from "react-router";
import Picture from "./Picture";
import { AMENITIES } from "../lib/amenities";
import Rating from "./Rating";
import { formatPrice, seats } from "../lib/format";
import type { Space } from "../types/Space";

const SHOWN = 3;

interface SpaceCardProps {
  space: Space;
  heading: "h2" | "h3";
  /** What was asked for in the search, so that the space opens on that day. */
  search?: string;
}

export default function SpaceCard({ space, heading: Heading, search = "" }: SpaceCardProps) {
  const rest = space.amenities.length - SHOWN;
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-xl border bg-white">
      <div className="aspect-4/3 overflow-hidden bg-wood-200">
        <Picture
          path={space.images[0]}
          alt=""
          loading="lazy"
          className="size-full transition-transform duration-300 group-hover:scale-105"
        />
      </div>
      <div className="flex flex-1 flex-col gap-1 p-4">
        <Heading className="text-xl wrap-anywhere">
          {/* The whole card is the link */}
          <Link to={{ pathname: `/espacios/${space.id}`, search }} className="after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:-outline-offset-3 focus-visible:after:outline-ink">
            {space.name}
          </Link>
        </Heading>
        <p className="text-forest-500 wrap-anywhere">
          {space.city}, {seats(space.capacity)}
        </p>
        <p className="text-sm">
          <Rating average={space.rating} count={space.reviews} />
        </p>
        <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-sm">
          {space.amenities.slice(0, SHOWN).map((amenity) => {
            const { label, icon: Icon } = AMENITIES[amenity];
            return (
              <li key={amenity} className="flex items-center gap-1.5">
                <Icon aria-hidden="true" className="text-forest-700" />
                {label}
              </li>
            );
          })}
          {rest > 0 && (
            <li>
              <span aria-hidden="true">+{rest}</span>
              <span className="sr-only">y {rest} más</span>
            </li>
          )}
        </ul>
        <p className="mt-auto pt-4">
          <strong className="font-display text-xl font-extrabold">{formatPrice(space.hourlyPrice)}</strong> por hora y persona
        </p>
      </div>
    </article>
  );
}

/** As tall as a card: going back to the results lands on the same place. */
export function SpaceCardSkeleton() {
  return (
    <div aria-hidden="true" className="animate-pulse overflow-hidden rounded-xl border">
      <div className="aspect-4/3 bg-forest-50" />
      <div className="space-y-3 p-4">
        <div className="h-5 w-2/3 rounded bg-forest-50" />
        <div className="h-4 w-1/2 rounded bg-forest-50" />
        <div className="h-4 w-3/4 rounded bg-forest-50" />
        <div className="h-4 w-1/3 rounded bg-forest-50" />
        <div className="h-4 w-1/2 rounded bg-forest-50" />
        <div className="h-7 w-3/5 rounded bg-forest-50" />
      </div>
    </div>
  );
}
