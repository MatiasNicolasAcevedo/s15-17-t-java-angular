import { createContext, useContext } from "react";
import type { User } from "../types/User";

export interface AuthContextType {
  isAuthenticated: boolean;
  /** Null while it loads, even with a session. */
  user: User | null;
  /** After the profile changes. */
  setUser: (user: User) => void;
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
