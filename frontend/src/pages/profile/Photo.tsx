import { useState } from "react";
import { button } from "../../components/buttonStyles";
import Notice from "../../components/Notice";
import { ApiError, pictureUrl } from "../../services/http";
import { updateUser } from "../../services/users";
import type { User } from "../../types/User";

const MAX_MB = 5;

export default function Photo({ user, onChange }: { user: User; onChange: (user: User) => void }) {
  const [problem, setProblem] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  const upload = async (photo: File) => {
    if (photo.size > MAX_MB * 1024 * 1024) return setProblem(`La foto no puede pesar más de ${MAX_MB} MB.`);
    if (!photo.size) return setProblem("Ese archivo está vacío. Elegí otra foto.");
    setSending(true);
    setProblem(null);
    try {
      onChange(await updateUser(user.id_user, { photo }));
    } catch (error) {
      setProblem(error instanceof ApiError ? error.message : "No pudimos guardar la foto. Probá de nuevo.");
    }
    setSending(false);
  };

  return (
    <section aria-label="Foto y cuenta" className="grid grid-cols-[minmax(0,1fr)] content-start justify-items-start gap-4">
      <div className="flex max-w-full items-center gap-5">
        {user.profilePicture ? (
          <img src={pictureUrl(user.profilePicture)} alt="Tu foto" className="size-28 shrink-0 rounded-full bg-wood-200 object-cover" />
        ) : (
          <span aria-hidden="true" className="grid size-28 shrink-0 place-items-center rounded-full bg-forest-800 font-display text-4xl font-extrabold text-white">
            {initials(user.fullName)}
          </span>
        )}
        <div className="min-w-0">
          <p className="font-display text-xl font-extrabold break-words">{user.fullName}</p>
          <p className="break-words">{user.email}</p>
        </div>
      </div>
      {problem && <Notice>{problem}</Notice>}
      <div>
        <input
          id="photo"
          type="file"
          accept="image/png,image/jpeg"
          disabled={sending}
          aria-describedby="photo-note"
          className="peer sr-only"
          onChange={(event) => {
            const photo = event.target.files?.[0];
            // So that choosing the same file again tries again
            event.target.value = "";
            if (photo) void upload(photo);
          }}
        />
        {/* The browser writes its own button in its own language: ours stands for it */}
        <label
          htmlFor="photo"
          className={`${button.secondary} cursor-pointer peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink`}
        >
          {user.profilePicture ? "Cambiar la foto" : "Agregar una foto"}
        </label>
        <p id="photo-note" role="status" className="mt-1.5 text-sm text-forest-500">
          {sending ? "Guardando la foto…" : `JPEG o PNG, hasta ${MAX_MB} MB.`}
        </p>
      </div>
    </section>
  );
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? "")
    .join("");
