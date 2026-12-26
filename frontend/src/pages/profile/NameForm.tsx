import { useState } from "react";
import { useForm } from "react-hook-form";
import { button } from "../../components/buttonStyles";
import Field from "../../components/Field";
import Notice from "../../components/Notice";
import { nameRules } from "../../lib/accountRules";
import { ApiError } from "../../services/http";
import { updateUser } from "../../services/users";
import type { User } from "../../types/User";
import Saved from "./Saved";

export default function NameForm({ user, onChange }: { user: User; onChange: (user: User) => void }) {
  const [problem, setProblem] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const { register, handleSubmit, setError, formState } = useForm({ values: { fullName: user.fullName } });

  const submit = async ({ fullName }: { fullName: string }) => {
    setProblem(null);
    setSaved(false);
    try {
      onChange(await updateUser(user.id_user, { fullName }));
      setSaved(true);
    } catch (error) {
      const field = error instanceof ApiError ? error.fields.fullName : undefined;
      if (field) setError("fullName", { message: field });
      else setProblem(error instanceof ApiError ? error.message : "No pudimos guardar el nombre. Probá de nuevo.");
    }
  };

  return (
    <form noValidate aria-labelledby="name-title" onSubmit={(event) => void handleSubmit(submit, () => setSaved(false))(event)} className="grid justify-items-start gap-5 *:w-full">
      <h2 id="name-title" className="text-2xl">
        Tu nombre
      </h2>
      {problem && <Notice>{problem}</Notice>}
      <Field
        id="fullName"
        label="Nombre y apellido"
        autoComplete="name"
        error={formState.errors.fullName?.message}
        {...register("fullName", nameRules)}
      />
      <div className="flex flex-wrap items-center gap-4">
        <button className={button.primary} disabled={formState.isSubmitting}>
          Guardar nombre
        </button>
        <Saved when={saved}>Nombre guardado.</Saved>
      </div>
    </form>
  );
}
