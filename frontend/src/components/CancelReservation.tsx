import { useLayoutEffect, useRef, useState } from "react";
import { formatDay } from "../lib/format";
import { ApiError } from "../services/http";
import { cancelReservation } from "../services/reservations";
import type { Reservation } from "../types/Space";
import { button } from "./buttonStyles";
import Notice from "./Notice";

/** Asks once before cancelling, in the same place. `onChange` loads the reservation again. */
export default function CancelReservation({ reservation, onChange }: { reservation: Reservation; onChange: () => void }) {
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

  const cancel = async () => {
    setSending(true);
    setProblem(null);
    try {
      await cancelReservation(reservation.id);
      onChange();
    } catch (error) {
      setProblem(error instanceof ApiError ? error.message : "No pudimos cancelar. Probá de nuevo.");
      setSending(false);
      // The pressed button was disabled meanwhile, and that loses the focus
      question.current?.focus();
    }
  };

  if (!asking)
    return (
      <button
        ref={opener}
        type="button"
        className="mt-4 inline-flex min-h-11 items-center font-semibold text-danger underline underline-offset-4"
        onClick={() => setAsking(true)}
      >
        Cancelar esta reserva
      </button>
    );
  return (
    <div className="mt-6 grid max-w-xl justify-items-start gap-4 rounded-xl border-2 border-danger p-5">
      <p ref={question} tabIndex={-1} className="outline-none">
        ¿Cancelás tu reserva en <strong>{reservation.workspace.name}</strong> del {formatDay(reservation.startTime.split("T")[0])}? Tus
        lugares quedan libres para otras personas.
      </p>
      {problem && <Notice>{problem}</Notice>}
      <div className="flex flex-wrap gap-3">
        <button type="button" className={button.danger} disabled={sending} onClick={() => void cancel()}>
          {sending ? "Cancelando…" : "Sí, cancelar"}
        </button>
        <button type="button" className={button.secondary} disabled={sending} onClick={() => setAsking(false)}>
          No, la mantengo
        </button>
      </div>
    </div>
  );
}
