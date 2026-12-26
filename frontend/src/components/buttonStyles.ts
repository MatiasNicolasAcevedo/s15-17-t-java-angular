const base =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-5 py-2.5 font-semibold transition-colors disabled:opacity-60";

export const button = {
  /** One per view: the step that moves forward. */
  primary: `${base} bg-leaf text-ink hover:bg-leaf-bright`,
  secondary: `${base} border border-forest-500 text-forest-800 hover:bg-forest-50`,
  /** What cannot be undone. */
  danger: `${base} bg-danger text-white hover:opacity-90`,
};
