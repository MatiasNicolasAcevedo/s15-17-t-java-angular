import { useAuth } from "../../auth/useAuth";
import PageState from "../../components/PageState";
import { useRequest } from "../../lib/useRequest";
import { useTitle } from "../../lib/useTitle";
import { session } from "../../services/session";
import { fetchUser } from "../../services/users";
import NameForm from "./NameForm";
import PasswordForm from "./PasswordForm";
import Photo from "./Photo";

export default function ProfilePage() {
  useTitle("Perfil");
  const { user: known, setUser } = useAuth();
  // The one of the session may not have loaded
  const { data, error, reload } = useRequest(known ? null : "me", () => fetchUser(session.read()?.userId ?? ""));
  const user = known ?? data;

  if (!user) return <PageState error={error} onRetry={reload} />;

  return (
    <main className="gutter py-10 sm:py-14">
      <h1 className="text-3xl sm:text-5xl">Tu perfil</h1>
      <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-16">
        <Photo user={user} onChange={setUser} />
        <div className="grid max-w-md gap-12">
          <NameForm user={user} onChange={setUser} />
          <PasswordForm user={user} />
        </div>
      </div>
    </main>
  );
}
