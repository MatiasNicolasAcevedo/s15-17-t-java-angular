export interface FrameProps {
  id: string;
  label: string;
  hint?: string;
  error?: string;
}

/** What ties a control to its note. */
export const noteProps = ({ id, hint, error }: Omit<FrameProps, "label">) => ({
  id,
  "aria-invalid": !!error,
  "aria-describedby": (error ?? hint) ? `${id}-note` : undefined,
});
