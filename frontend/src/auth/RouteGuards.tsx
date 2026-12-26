import type { ReactElement } from "react";
import { Navigate, useLocation } from "react-router";
import PageState from "../components/PageState";
import NotFoundPage from "../pages/notFound/NotFoundPage";
import { useAuth } from "./useAuth";
import { useCurrentUser } from "./useCurrentUser";

/** Sends visitors to log in and remembers where they were going. */
export function ProtectedRoute({ element }: { element: ReactElement }) {
  const { isAuthenticated } = useAuth();
  const { pathname, search } = useLocation();
  return isAuthenticated ? element : <Navigate to="/login" replace state={{ from: pathname + search }} />;
}

/** For anyone else, the page does not exist. The API refuses on its own. */
export function AdminRoute({ element }: { element: ReactElement }) {
  return <ProtectedRoute element={<OnlyAdmin element={element} />} />;
}

function OnlyAdmin({ element }: { element: ReactElement }) {
  const { user, error, reload } = useCurrentUser();
  if (!user) return <PageState error={error} onRetry={reload} />;
  return user.role === "ADMIN" ? element : <NotFoundPage />;
}

export function UnauthenticatedRoute({ element }: { element: ReactElement }) {
  const { isAuthenticated } = useAuth();
  const from = (useLocation().state as { from?: string } | null)?.from;
  return isAuthenticated ? <Navigate to={from ?? "/espacios"} replace /> : element;
}
