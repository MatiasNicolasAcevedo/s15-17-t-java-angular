import type { UserI } from "../types/Types";
import { request } from "./http";

interface LoginResponse {
  token: string;
  id_user: number;
}

export const loginUser = (email: string, password: string) =>
  request<LoginResponse>("/auth/login", { method: "POST", body: { email, password } });

export const registerUser = (email: string, password: string, fullName: string) =>
  request<unknown>("/auth/register", { method: "POST", body: { email, password, fullName } });

export const fetchUser = (id: string) => request<UserI>(`/user/getUserById/${id}`);
