import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { LuStar } from "react-icons/lu";
import { button } from "../../components/buttonStyles";
import { control } from "../../components/Field";
import Notice from "../../components/Notice";
import { ApiError } from "../../services/http";
import { reviewReservation } from "../../services/reservations";
import type { Reservation } from "../../types/Space";

const MAX_COMMENT = 500;
const WORDS = ["", "Malo", "Regular", "Bien", "Muy bien", "Excelente"];

/** For who already went. */
export default function ReviewForm({ reservation, onSent }: { reservation: Reservation; onSent: () => void }) {
  const [problem, setProblem] = useState<string | null>(null);
  const { register, handleSubmit, control: form, formState } = useForm({ defaultValues: { rating: "", comment: "" } });
  const { errors, isSubmitting } = formState;
  const rating = Number(useWatch({ control: form, name: "rating" }));

  const submit = async (fields: { rating: string; comment: string }) => {
    setProblem(null);
    try {
      await reviewReservation(reservation.id, Number(fields.rating), fields.comment);
      onSent();
    } catch (error) {
      setProblem(error instanceof ApiError ? error.message : "No pudimos guardar tu opinión. Probá de nuevo.");
    }
  };

  return (
    <form
      noValidate
      aria-labelledby="review-title"
      onSubmit={(event) => void handleSubmit(submit)(event)}
      className="mt-10 grid max-w-xl gap-5 rounded-xl border-2 border-forest-200 p-5 sm:p-7"
    >
      <h2 id="review-title" className="text-2xl">
        ¿Cómo te fue en {reservation.workspace.name}?
      </h2>
      {problem && <Notice>{problem}</Notice>}
      <fieldset aria-describedby={errors.rating && "rating-error"}>
        <legend className="mb-1 font-semibold">Tu puntaje</legend>
        <div className="flex flex-wrap items-center gap-x-4">
          <div className="-ml-2 flex">
            {[1, 2, 3, 4, 5].map((point) => (
              <label key={point} className="grid size-11 cursor-pointer place-items-center rounded-lg has-focus-visible:outline-3 has-focus-visible:outline-ink">
                <input type="radio" value={point} className="sr-only" {...register("rating", { required: "Elegí un puntaje." })} />
                <span className="sr-only">
                  {point} de 5, {WORDS[point].toLowerCase()}
                </span>
                <LuStar aria-hidden="true" className={`text-3xl ${point <= rating ? "fill-leaf text-forest-700" : "text-forest-500"}`} />
              </label>
            ))}
          </div>
          <span aria-hidden="true">{WORDS[rating]}</span>
        </div>
        {errors.rating && (
          <p id="rating-error" role="alert" className="text-sm font-medium text-danger">
            {errors.rating.message}
          </p>
        )}
      </fieldset>
      <div>
        <label htmlFor="comment" className="mb-1.5 block font-semibold">
          Contá algo que le sirva a otra persona (opcional)
        </label>
        <textarea id="comment" rows={4} maxLength={MAX_COMMENT} aria-describedby="comment-note" className={control} {...register("comment")} />
        <p id="comment-note" className="mt-1.5 text-sm text-forest-500">
          Hasta {MAX_COMMENT} caracteres. Se publica con tu nombre y la inicial de tu apellido.
        </p>
      </div>
      <button className={`${button.primary} justify-self-start`} disabled={isSubmitting}>
        {isSubmitting ? "Publicando…" : "Publicar opinión"}
      </button>
    </form>
  );
}
