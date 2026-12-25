import type { ReactNode } from "react";
import table from "../assets/long-table.svg";

/** Log in and sign up: the form next to the table. */
export default function AuthLayout({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="grid lg:min-h-[44rem] lg:grid-cols-2">
      <div className="mx-auto w-full max-w-md px-5 py-10 sm:py-16">
        <h1 className="mb-7 text-3xl sm:text-4xl">{title}</h1>
        {children}
      </div>
      <div className="relative hidden overflow-hidden bg-forest-800 lg:block" aria-hidden="true">
        {/* The same table, standing up and cropped */}
        <img src={table} alt="" className="absolute top-1/2 left-1/2 h-[34rem] w-[215rem] max-w-none -translate-1/2 rotate-90" />
      </div>
    </main>
  );
}
