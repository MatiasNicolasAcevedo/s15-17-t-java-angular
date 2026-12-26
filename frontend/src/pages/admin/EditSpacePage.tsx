import { useLayoutEffect, useRef, useState } from "react";
import { Link, useLocation, useParams } from "react-router";
import PageState from "../../components/PageState";
import { spaceNow, toDay } from "../../lib/format";
import { useRequest } from "../../lib/useRequest";
import { useTitle } from "../../lib/useTitle";
import { fetchDaySpaces, updateSpace } from "../../services/admin";
import type { AdminSpace } from "../../types/Admin";
import NotFoundPage from "../notFound/NotFoundPage";
import BackToPanel from "./BackToPanel";
import Offer from "./Offer";
import Pictures from "./Pictures";
import SpaceForm from "./SpaceForm";

export default function EditSpacePage() {
  const { id = "" } = useParams();
  const [today] = useState(() => toDay(spaceNow()));
  const { data, error, reload } = useRequest(id, (signal) => fetchDaySpaces(today, signal));
  if (!data) return <PageState error={error} onRetry={reload} />;
  const space = data.find((other) => String(other.id) === id);
  return space ? <Editor key={id} initial={space} /> : <NotFoundPage />;
}

function Editor({ initial }: { initial: AdminSpace }) {
  const [space, setSpace] = useState(initial);
  const arrival = (useLocation().state as { message?: string } | null)?.message;
  const [message, setMessage] = useState(arrival ? { text: arrival } : null);
  const notice = useRef<HTMLParagraphElement>(null);
  useTitle(`Editar ${space.name}`);

  // A new object each time: saving twice says it twice
  useLayoutEffect(() => {
    if (!message) return;
    notice.current?.focus();
    window.scrollTo(0, 0);
  }, [message]);

  const change = (saved: Partial<AdminSpace>) => setSpace((current) => ({ ...current, ...saved }));

  return (
    <main className="gutter pt-5 pb-16">
      <BackToPanel />
      <h1 className="mt-2 text-3xl wrap-anywhere sm:text-5xl">{space.name}</h1>
      <Link to={`/espacios/${space.id}`} className="mt-3 inline-block underline underline-offset-4">
        Ver cómo lo ve el público
      </Link>
      {message && (
        <p ref={notice} tabIndex={-1} role="status" className="mt-5 max-w-xl rounded-lg bg-forest-50 p-4 font-medium outline-none">
          {message.text}
        </p>
      )}
      <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <section aria-labelledby="data-title">
          <h2 id="data-title" className="mb-5 text-2xl">
            Datos
          </h2>
          <SpaceForm
            space={space}
            action="Guardar cambios"
            onSave={async (data) => {
              change(await updateSpace(space.id, data));
              setMessage({ text: "Cambios guardados." });
            }}
          />
        </section>
        <div className="grid grid-cols-[minmax(0,1fr)] content-start gap-12">
          <Pictures space={space} onChange={change} />
          <Offer space={space} onChange={change} />
        </div>
      </div>
    </main>
  );
}
