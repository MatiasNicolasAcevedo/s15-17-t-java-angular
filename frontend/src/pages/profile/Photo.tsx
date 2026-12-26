import { useState } from "react";
import Notice from "../../components/Notice";
import PhotoPicker from "../../components/PhotoPicker";
import { photoProblem } from "../../lib/photos";
import { ApiError, pictureUrl } from "../../services/http";
import { updateUser } from "../../services/users";
import type { User } from "../../types/User";

export default function Photo({ user, onChange }: { user: User; onChange: (user: User) => void }) {
  const [problem, setProblem] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  const upload = async (photo: File) => {
    const refused = photoProblem(photo);
    if (refused) return setProblem(refused);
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
      <PhotoPicker
        id="photo"
        label={user.profilePicture ? "Cambiar la foto" : "Agregar una foto"}
        sending={sending}
        onPick={([photo]) => void upload(photo)}
      />
    </section>
  );
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? "")
    .join("");
