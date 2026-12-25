import type { UserI } from "../types/Types";
import { request } from "./http";

export interface SessionResponse {
  token: string;
  id_user: number;
}

export const loginUser = (email: string, password: string) =>
  request<SessionResponse>("/auth/login", { method: "POST", body: { email, password } });

export const registerUser = async (email: string, password: string, fullName: string): Promise<SessionResponse> => {
  const { token, id } = await request<{ token: string; id: number }>("/auth/register", {
    method: "POST",
    body: { email, password, fullName },
  });
  return { token, id_user: id };
};

export const fetchUser = (id: string) => request<UserI>(`/user/getUserById/${id}`);
