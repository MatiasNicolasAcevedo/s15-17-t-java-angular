import { useAuth } from "../../auth/useAuth";
import { useCurrentUser } from "../../auth/useCurrentUser";
import PageState from "../../components/PageState";
import { useTitle } from "../../lib/useTitle";
import NameForm from "./NameForm";
import PasswordForm from "./PasswordForm";
import Photo from "./Photo";

export default function ProfilePage() {
  useTitle("Perfil");
  const { setUser } = useAuth();
  const { user, error, reload } = useCurrentUser();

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
