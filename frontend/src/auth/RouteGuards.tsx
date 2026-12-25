import type { ReactElement } from "react";
import { Navigate, useLocation } from "react-router";
import { useAuth } from "./useAuth";

/** Sends visitors to log in and remembers where they were going. */
export function ProtectedRoute({ element }: { element: ReactElement }) {
  const { isAuthenticated } = useAuth();
  const { pathname, search } = useLocation();
  return isAuthenticated ? element : <Navigate to="/login" replace state={{ from: pathname + search }} />;
}

export function UnauthenticatedRoute({ element }: { element: ReactElement }) {
  const { isAuthenticated } = useAuth();
  const from = (useLocation().state as { from?: string } | null)?.from;
  return isAuthenticated ? <Navigate to={from ?? "/dashboard"} replace /> : element;
}
