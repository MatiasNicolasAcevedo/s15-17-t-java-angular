import { createContext, useContext } from "react";
import type { UserI } from "../types/Types";

export interface AuthContextType {
  isAuthenticated: boolean;
  /** Null while it loads, even with a session. */
  user: UserI | null;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, fullName: string) => Promise<void>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};
