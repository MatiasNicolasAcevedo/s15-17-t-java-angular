import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useLocation } from "react-router";
import { useAuth } from "../../auth/useAuth";
import AuthLayout from "../../components/AuthLayout";
import { button } from "../../components/buttonStyles";
import Field from "../../components/Field";
import Notice from "../../components/Notice";
import { useTitle } from "../../lib/useTitle";
import { ApiError } from "../../services/http";

interface LoginFields {
  email: string;
  password: string;
}

const DEMO_PASSWORD = "Demo1234!";
const DEMO_ACCOUNTS = [
  { name: "Entrar como Vera", detail: "reserva espacios", email: "vera@woodwork.local" },
  { name: "Entrar como administración", detail: "gestiona los espacios", email: "admin@woodwork.local" },
];

export default function LoginPage() {
  useTitle("Ingresar");
  const { login } = useAuth();
  const { state } = useLocation();
  const [problem, setProblem] = useState<string | null>(null);
  const { register, handleSubmit, formState } = useForm<LoginFields>();
  const { errors } = formState;
  const [entering, setEntering] = useState(false);

  const enter = async ({ email, password }: LoginFields) => {
    setProblem(null);
    setEntering(true);
    try {
      await login(email, password);
    } catch (error) {
      setProblem(error instanceof ApiError ? error.message : "No pudimos iniciar sesión. Probá de nuevo.");
      setEntering(false);
    }
  };

  return (
    <AuthLayout title="Ingresá a WoodWork">
      {import.meta.env.VITE_DEMO_ACCOUNTS === "true" && (
        <section aria-labelledby="demo-title" className="mb-8 rounded-xl bg-wood-200 p-4">
          <h2 id="demo-title" className="text-lg">
            Cuentas de demostración
          </h2>
          <ul className="mt-3 grid gap-2.5">
            {DEMO_ACCOUNTS.map(({ name, detail, email }) => (
              <li key={email}>
                <button
                  type="button"
                  disabled={entering}
                  onClick={() => void enter({ email, password: DEMO_PASSWORD })}
                  className="flex min-h-11 w-full flex-wrap items-baseline gap-x-2 rounded-lg bg-white px-4 py-2.5 text-left hover:bg-forest-50"
                >
                  <strong>{name}</strong> <span className="text-sm">{detail}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
      <form noValidate onSubmit={(event) => void handleSubmit(enter)(event)} className="grid gap-5">
        {problem && <Notice>{problem}</Notice>}
        <Field
          id="email"
          label="Email"
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          {...register("email", { required: "Ingresá tu email." })}
        />
        <Field
          id="password"
          label="Contraseña"
          type="password"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register("password", { required: "Ingresá tu contraseña." })}
        />
        <button className={button.primary} disabled={entering}>
          {entering ? "Ingresando…" : "Ingresar"}
        </button>
      </form>
      <p className="mt-6">
        ¿No tenés cuenta?{" "}
        <Link to="/register" state={state as unknown} className="font-semibold underline underline-offset-4">
          Registrate
        </Link>
      </p>
    </AuthLayout>
  );
}
