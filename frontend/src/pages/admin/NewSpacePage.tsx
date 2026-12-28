import { useNavigate } from "react-router";
import { useTitle } from "../../lib/useTitle";
import { createSpace } from "../../services/admin";
import BackToPanel from "./BackToPanel";
import SpaceForm from "./SpaceForm";

export default function NewSpacePage() {
  useTitle("Agregar espacio");
  const navigate = useNavigate();
  return (
    <main className="gutter pt-5 pb-16">
      <BackToPanel />
      <h1 className="mt-2 mb-8 text-3xl sm:text-5xl">Agregar espacio</h1>
      <div className="max-w-2xl">
        <SpaceForm
          action="Agregar espacio"
          onSave={async (data) => {
            const { id } = await createSpace(data);
            await navigate(`/admin/espacios/${id}`, { replace: true, state: { message: "Espacio agregado. Ya se puede reservar; sumale fotos." } });
          }}
        />
      </div>
    </main>
  );
}
