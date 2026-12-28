import { useLayoutEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { button } from "../../components/buttonStyles";
import Notice from "../../components/Notice";
import { deleteSpace, setHidden } from "../../services/admin";
import { ApiError } from "../../services/http";
import type { AdminSpace } from "../../types/Admin";
import type { Space } from "../../types/Space";

/** Whether people can book it: hiding can be undone, deleting cannot. */
export default function Offer({ space, onChange }: { space: AdminSpace; onChange: (space: Space) => void }) {
  const { id, name, hidden, upcoming, deletable } = space;
  const navigate = useNavigate();
  const [asking, setAsking] = useState(false);
  const [sending, setSending] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const question = useRef<HTMLParagraphElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const wasAsking = useRef(false);

  // The button that was pressed goes away: the focus follows
  useLayoutEffect(() => {
    if (asking) question.current?.focus();
    else if (wasAsking.current) opener.current?.focus();
    wasAsking.current = asking;
  }, [asking]);

  const send = async (change: () => Promise<void>) => {
    setSending(true);
    setProblem(null);
    try {
      await change();
    } catch (error) {
      setProblem(error instanceof ApiError ? error.message : "No pudimos guardar el cambio. Probá de nuevo.");
    }
    setSending(false);
  };

  return (
    <section aria-labelledby="offer-title" className="grid justify-items-start gap-4">
      <h2 id="offer-title" className="text-2xl">
        Disponibilidad
      </h2>
      <p role="status">{hidden ? "Está oculto: no aparece en las búsquedas ni recibe reservas." : "Se puede buscar y reservar."}</p>
      {upcoming > 0 && (
        <p className="rounded-lg bg-wood-200 p-4">
          {upcoming === 1 ? "Tiene 1 reserva por venir, que sigue" : `Tiene ${upcoming} reservas por venir, que siguen`} en pie aunque
          esté oculto. Hay que recibir a esas personas.
        </p>
      )}
      {problem && <Notice>{problem}</Notice>}
      <button
        type="button"
        className={`${button.secondary} aria-disabled:opacity-60`}
        // Not `disabled`, which would lose the focus
        aria-disabled={sending}
        onClick={() => !sending && void send(async () => onChange(await setHidden(id, !hidden)))}
      >
        {hidden ? "Volver a ofrecerlo" : "Ocultar espacio"}
      </button>
      {deletable && !asking && (
        <button
          ref={opener}
          type="button"
          className="inline-flex min-h-11 items-center font-semibold text-danger underline underline-offset-4"
          onClick={() => setAsking(true)}
        >
          Borrar espacio
        </button>
      )}
      {asking && (
        <div className="grid justify-items-start gap-4 rounded-xl border-2 border-danger p-5">
          <p ref={question} tabIndex={-1} className="outline-none">
            ¿Borrás <strong>{name}</strong> y sus fotos? No se puede deshacer.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              className={button.danger}
              disabled={sending}
              onClick={() =>
                void send(async () => {
                  await deleteSpace(id);
                  await navigate("/admin", { replace: true, state: { deleted: name } });
                })
              }
            >
              Sí, borrar
            </button>
            <button type="button" className={button.secondary} disabled={sending} onClick={() => setAsking(false)}>
              No, lo mantengo
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
