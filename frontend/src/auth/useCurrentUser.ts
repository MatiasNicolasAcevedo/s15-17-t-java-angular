import { useRequest } from "../lib/useRequest";
import { session } from "../services/session";
import { fetchUser } from "../services/users";
import { useAuth } from "./useAuth";

/** The one of the session, or asks for it: it may not have loaded. */
export function useCurrentUser() {
  const { user: known } = useAuth();
  const { data, error, reload } = useRequest(known ? null : "me", () => fetchUser(session.read()?.userId ?? ""));
  return { user: known ?? data, error, reload };
}
