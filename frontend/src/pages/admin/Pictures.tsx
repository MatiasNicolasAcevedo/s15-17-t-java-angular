import { useRef, useState } from "react";
import { button } from "../../components/buttonStyles";
import Notice from "../../components/Notice";
import PhotoPicker from "../../components/PhotoPicker";
import Picture from "../../components/Picture";
import { photoProblem } from "../../lib/photos";
import { addPicture, arrangePictures } from "../../services/admin";
import { ApiError } from "../../services/http";
import type { Space } from "../../types/Space";

/** Each change is saved at once. */
export default function Pictures({ space, onChange }: { space: Space; onChange: (space: Space) => void }) {
  const [problem, setProblem] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const title = useRef<HTMLHeadingElement>(null);
  const { id, images } = space;

  const send = async (change: () => Promise<void>) => {
    setSending(true);
    setProblem(null);
    try {
      await change();
    } catch (error) {
      setProblem(error instanceof ApiError ? error.message : "No pudimos guardar las fotos. Probá de nuevo.");
    }
    setSending(false);
  };

  const add = (photos: File[]) => {
    const refused = photos.map(photoProblem).find((reason) => reason);
    if (refused) return setProblem(refused);
    // One by one: they stay in order, and one that fails does not lose the others
    void send(async () => {
      for (const photo of photos) onChange(await addPicture(id, photo));
    });
  };

  const arrange = (next: string[]) => {
    // The button that was pressed goes away
    title.current?.focus();
    void send(async () => onChange(await arrangePictures(id, next)));
  };

  return (
    <section aria-labelledby="pictures-title">
      <h2 ref={title} tabIndex={-1} id="pictures-title" className="mb-1 text-2xl outline-none">
        Fotos
      </h2>
      <p className="mb-4">La primera es la portada.</p>
      {images.length > 0 && (
        <ul className="mb-5">
          {images.map((image, i) => (
            <li key={image} className="flex items-center gap-4 border-t py-3">
              <Picture path={image} alt={`Foto ${i + 1}`} className="aspect-4/3 w-28 shrink-0 rounded-md" />
              <div className="flex flex-wrap gap-2">
                {i > 0 && (
                  <button
                    type="button"
                    className={button.secondary}
                    aria-label={`Usar de portada la foto ${i + 1}`}
                    disabled={sending}
                    onClick={() => arrange([image, ...images.filter((other) => other !== image)])}
                  >
                    Usar de portada
                  </button>
                )}
                <button
                  type="button"
                  className={button.secondary}
                  aria-label={`Quitar la foto ${i + 1}`}
                  disabled={sending}
                  onClick={() => arrange(images.filter((other) => other !== image))}
                >
                  Quitar
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <div className="grid gap-4">
        {problem && <Notice>{problem}</Notice>}
        <PhotoPicker id="pictures" label="Agregar fotos" multiple sending={sending} onPick={add} />
      </div>
    </section>
  );
}
