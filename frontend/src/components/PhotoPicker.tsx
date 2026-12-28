import { MAX_MB } from "../lib/photos";
import { button } from "./buttonStyles";

interface PhotoPickerProps {
  id: string;
  label: string;
  sending: boolean;
  multiple?: boolean;
  onPick: (photos: File[]) => void;
}

/** The browser writes its own button in its own language: ours stands for it. */
export default function PhotoPicker({ id, label, sending, multiple, onPick }: PhotoPickerProps) {
  return (
    <div>
      <input
        id={id}
        type="file"
        accept="image/png,image/jpeg"
        multiple={multiple}
        disabled={sending}
        aria-describedby={`${id}-note`}
        className="peer sr-only"
        onChange={(event) => {
          const photos = [...(event.target.files ?? [])];
          // So that choosing the same file again tries again
          event.target.value = "";
          if (photos.length) onPick(photos);
        }}
      />
      <label
        htmlFor={id}
        className={`${button.secondary} cursor-pointer peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink`}
      >
        {label}
      </label>
      <p id={`${id}-note`} role="status" className="mt-1.5 text-sm text-forest-500">
        {sending ? "Guardando la foto…" : `JPEG o PNG, hasta ${MAX_MB} MB.`}
      </p>
    </div>
  );
}
