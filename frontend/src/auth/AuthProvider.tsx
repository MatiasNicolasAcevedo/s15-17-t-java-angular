import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { onSessionExpired } from "../services/http";
import { session } from "../services/session";
import { fetchUser, loginUser, registerUser, type SessionResponse } from "../services/users";
import type { User } from "../types/User";
import { AuthContext } from "./useAuth";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [current, setCurrent] = useState(session.read);
  const [user, setUser] = useState<User | null>(null);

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

  const enter = useCallback(({ token, id_user }: SessionResponse) => {
    const next = { token, userId: String(id_user) };
    session.save(next);
    setCurrent(next);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    enter(await loginUser(email, password));
  }, [enter]);

  const register = useCallback(async (email: string, password: string, fullName: string) => {
    enter(await registerUser(email, password, fullName));
  }, [enter]);

  const value = useMemo(
    () => ({ isAuthenticated: current !== null, user, setUser, login, register, logout }),
    [current, user, login, register, logout],
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}
