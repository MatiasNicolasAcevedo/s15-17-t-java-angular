import type { ApiError } from "../services/http";
import { button } from "./buttonStyles";
import Notice from "./Notice";

/** While the only thing on the page loads, or when it could not load. */
export default function PageState({ error, onRetry }: { error?: ApiError; onRetry: () => void }) {
  return (
    <main className="gutter flex min-h-[60vh] flex-col items-start gap-4 py-12">
      {error ? (
        <>
          <Notice>{error.message}</Notice>
          <button type="button" className={button.secondary} onClick={onRetry}>
            Probar de nuevo
          </button>
        </>
      ) : (
        <p role="status">Cargando…</p>
      )}
    </main>
  );
}
