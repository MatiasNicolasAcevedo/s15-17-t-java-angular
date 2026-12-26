import type { ComponentProps, ReactNode } from "react";
import { noteProps, type FrameProps } from "../lib/field";

export const control =
  "block min-h-11 w-full rounded-lg border border-forest-500 bg-white px-3 py-2 text-base text-ink aria-invalid:border-danger aria-invalid:border-2";

/** An input with its label, its hint and its error, tied together for screen readers. */
export default function Field({ id, label, hint, error, ...input }: FrameProps & ComponentProps<"input">) {
  return (
    <FieldFrame {...{ id, label, hint, error }}>
      <input className={control} {...noteProps({ id, hint, error })} {...input} />
    </FieldFrame>
  );
}

/** The same around another control, which takes `noteProps`. */
export function FieldFrame({ id, label, hint, error, children }: FrameProps & { children: ReactNode }) {
  const note = error ?? hint;
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block font-semibold">
        {label}
      </label>
      {children}
      {note && (
        <p id={`${id}-note`} className={`mt-1.5 text-sm ${error ? "font-medium text-danger" : "text-forest-500"}`}>
          {note}
        </p>
      )}
    </div>
  );
}
