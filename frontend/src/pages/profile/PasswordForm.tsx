import { useState } from "react";
import { useForm } from "react-hook-form";
import { button } from "../../components/buttonStyles";
import Field from "../../components/Field";
import Notice from "../../components/Notice";
import { newPasswordRules, PASSWORD_HINT } from "../../lib/accountRules";
import { ApiError } from "../../services/http";
import { changePassword } from "../../services/users";
import type { User } from "../../types/User";
import Saved from "./Saved";

interface PasswordFields {
  currentPassword: string;
  password: string;
}

const NAMES = ["currentPassword", "password"] as const;

export default function PasswordForm({ user }: { user: User }) {
  const [problem, setProblem] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const { register, handleSubmit, setError, reset, formState } = useForm<PasswordFields>({
    defaultValues: { currentPassword: "", password: "" },
  });
  const { errors, isSubmitting } = formState;

  const submit = async ({ currentPassword, password }: PasswordFields) => {
    setProblem(null);
    setSaved(false);
    try {
      await changePassword(user.id_user, currentPassword, password);
      reset();
      setSaved(true);
    } catch (error) {
      const wrong = error instanceof ApiError ? NAMES.filter((name) => error.fields[name]) : [];
      wrong.forEach((name, i) => setError(name, { message: (error as ApiError).fields[name] }, { shouldFocus: i === 0 }));
      if (!wrong.length) setProblem(error instanceof ApiError ? error.message : "No pudimos cambiar la contraseña. Probá de nuevo.");
    }
  };

  return (
    <form noValidate aria-labelledby="password-title" onSubmit={(event) => void handleSubmit(submit, () => setSaved(false))(event)} className="grid gap-5">
      <h2 id="password-title" className="text-2xl">
        Cambiar la contraseña
      </h2>
      {problem && <Notice>{problem}</Notice>}
      {/* Password managers need to know whose it is */}
      <input type="text" autoComplete="username" value={user.email} readOnly hidden />
      <Field
        id="currentPassword"
        label="Contraseña actual"
        type="password"
        autoComplete="current-password"
        error={errors.currentPassword?.message}
        {...register("currentPassword", { required: "Ingresá tu contraseña actual." })}
      />
      <Field
        id="password"
        label="Contraseña nueva"
        type="password"
        autoComplete="new-password"
        hint={PASSWORD_HINT}
        error={errors.password?.message}
        {...register("password", newPasswordRules)}
      />
      <div className="flex flex-wrap items-center gap-4">
        <button className={button.primary} disabled={isSubmitting}>
          Cambiar contraseña
        </button>
        <Saved when={saved}>Contraseña cambiada.</Saved>
      </div>
    </form>
  );
}
