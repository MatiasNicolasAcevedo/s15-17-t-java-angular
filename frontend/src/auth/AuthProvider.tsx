import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { onSessionExpired } from "../services/http";
import { session } from "../services/session";
import { fetchUser, loginUser, registerUser } from "../services/users";
import type { UserI } from "../types/Types";
import { AuthContext } from "./useAuth";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [current, setCurrent] = useState(session.read);
  const [user, setUser] = useState<UserI | null>(null);

  const logout = useCallback(() => {
    session.clear();
    setCurrent(null);
    setUser(null);
  }, []);

  useEffect(() => onSessionExpired(logout), [logout]);

  useEffect(() => {
    if (!current) return;
    let active = true;
    fetchUser(current.userId)
      .then((data) => active && setUser(data))
      .catch((error: unknown) => console.error("Failed to load the user", error));
    return () => {
      active = false;
    };
  }, [current]);

  const login = useCallback(async (email: string, password: string) => {
    const { token, id_user } = await loginUser(email, password);
    const next = { token, userId: String(id_user) };
    session.save(next);
    setCurrent(next);
  }, []);

  const register = useCallback(async (email: string, password: string, fullName: string) => {
    await registerUser(email, password, fullName);
  }, []);

  const value = useMemo(
    () => ({ isAuthenticated: current !== null, user, login, register, logout }),
    [current, user, login, register, logout],
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}
