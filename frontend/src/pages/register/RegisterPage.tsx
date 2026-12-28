import { useState } from "react";
import { useForm, type Path } from "react-hook-form";
import { Link, useLocation } from "react-router";
import { useAuth } from "../../auth/useAuth";
import AuthLayout from "../../components/AuthLayout";
import { button } from "../../components/buttonStyles";
import Field from "../../components/Field";
import Notice from "../../components/Notice";
import { nameRules, newPasswordRules, PASSWORD_HINT } from "../../lib/accountRules";
import { useTitle } from "../../lib/useTitle";
import { ApiError } from "../../services/http";

interface RegisterFields {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
}

const FROM_SERVER: Path<RegisterFields>[] = ["fullName", "email", "password"];

export default function RegisterPage() {
  useTitle("Crear cuenta");
  const { register: createAccount } = useAuth();
  const { state } = useLocation();
  const [problem, setProblem] = useState<string | null>(null);
  const { register, handleSubmit, getValues, setError, trigger, formState } = useForm<RegisterFields>({ mode: "onTouched" });
  const { errors, isSubmitting, touchedFields } = formState;

  const submit = async ({ email, password, fullName }: RegisterFields) => {
    setProblem(null);
    try {
      await createAccount(email, password, fullName);
    } catch (error) {
      const fields = error instanceof ApiError ? FROM_SERVER.filter((name) => error.fields[name]) : [];
      fields.forEach((name) => setError(name, { message: (error as ApiError).fields[name] }));
      if (!fields.length) setProblem(error instanceof ApiError ? error.message : "No pudimos crear la cuenta. Probá de nuevo.");
    }
  };

  return (
    <AuthLayout title="Creá tu cuenta">
      <form noValidate onSubmit={(event) => void handleSubmit(submit)(event)} className="grid gap-5">
        {problem && <Notice>{problem}</Notice>}
        <Field
          id="fullName"
          label="Nombre y apellido"
          autoComplete="name"
          error={errors.fullName?.message}
          {...register("fullName", nameRules)}
        />
        <Field
          id="email"
          label="Email"
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          {...register("email", {
            required: "Ingresá tu email.",
            maxLength: { value: 50, message: "El email no puede tener más de 50 caracteres." },
            pattern: { value: /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i, message: "Ingresá un email válido." },
          })}
        />
        <Field
          id="password"
          label="Contraseña"
          type="password"
          autoComplete="new-password"
          hint={PASSWORD_HINT}
          error={errors.password?.message}
          {...register("password", {
            ...newPasswordRules,
            // Changing it after repeating it must say that they no longer match, but not before repeating it
            onChange: () => {
              if (touchedFields.confirmPassword) void trigger("confirmPassword");
            },
          })}
        />
        <Field
          id="confirmPassword"
          label="Repetí la contraseña"
          type="password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register("confirmPassword", {
            required: "Repetí la contraseña.",
            validate: (value) => value === getValues("password") || "Las contraseñas no coinciden.",
          })}
        />
        <button className={button.primary} disabled={isSubmitting}>
          {isSubmitting ? "Creando la cuenta…" : "Crear cuenta"}
        </button>
      </form>
      <p className="mt-6">
        ¿Ya tenés cuenta?{" "}
        <Link to="/login" state={state as unknown} className="font-semibold underline underline-offset-4">
          Ingresá
        </Link>
      </p>
    </AuthLayout>
  );
}
