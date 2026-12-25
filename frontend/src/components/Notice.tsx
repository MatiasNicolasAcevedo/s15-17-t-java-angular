import type { ReactNode } from "react";

/** What went wrong with the whole form or page. Read aloud when it appears. */
export default function Notice({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="rounded-lg border-2 border-danger px-4 py-3 font-medium text-danger">
      {children}
    </p>
  );
}
