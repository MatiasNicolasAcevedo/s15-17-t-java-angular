import { resetDemo } from "./store";

const link = "inline-flex min-h-11 items-center font-semibold underline underline-offset-4";

/** Says what this site is. Only in the online demo. */
export default function DemoBanner() {
  const reset = () => {
    resetDemo();
    window.location.assign(import.meta.env.BASE_URL);
  };

  return (
    <aside aria-label="Sobre esta demo" className="gutter flex flex-wrap items-center justify-between gap-x-6 bg-wood-200 py-1.5 text-sm">
      <p className="max-w-2xl py-1.5">
        <strong>Es una demo.</strong> Funciona entera en tu navegador: lo que escribas queda acá y no se envía a ningún lado.
      </p>
      <p className="flex flex-wrap gap-x-6">
        <button type="button" className={link} onClick={reset}>
          Empezar de cero
        </button>
        <a className={link} href="https://github.com/MatiasNicolasAcevedo/s15-17-t-java-angular">
          Ver el código
        </a>
      </p>
    </aside>
  );
}
