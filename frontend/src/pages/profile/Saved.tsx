import type { ReactNode } from "react";
import { LuCheck } from "react-icons/lu";

/** Always on the page, so that screen readers notice when it changes. */
export default function Saved({ when, children }: { when: boolean; children: ReactNode }) {
  return (
    <p role="status" className="flex items-center gap-1.5 font-medium">
      {when && (
        <>
          <LuCheck aria-hidden="true" className="text-xl text-forest-700" /> {children}
        </>
      )}
    </p>
  );
}
