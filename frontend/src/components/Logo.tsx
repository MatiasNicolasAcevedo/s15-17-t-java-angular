import logo from "../assets/logo.svg?url&no-inline";

/** In the color of the text around it. */
export default function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <svg viewBox="0 0 333 280" className="h-9 w-11" aria-hidden="true">
        <use href={`${logo}#mark`} />
      </svg>
      <svg viewBox="0 0 415 49" className="h-[18px] w-[152px]" role="img" aria-label="WoodWork">
        <use href={`${logo}#word`} />
      </svg>
    </span>
  );
}
