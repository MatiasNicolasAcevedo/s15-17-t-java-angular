import type { User } from "../types/User";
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

export const fetchUser = (id: string) => request<User>(`/user/getUserById/${id}`);

/** Only what comes is changed. */
export const updateUser = (id: number, { fullName, photo }: { fullName?: string; photo?: File }) => {
  const body = new FormData();
  if (fullName) body.set("fullName", fullName);
  if (photo) body.set("profilePicture", photo);
  return request<User>(`/user/updateUser/${id}`, { method: "PUT", body });
};

export const changePassword = (id: number, currentPassword: string, password: string) =>
  request<User>(`/user/changeUserPassword/${id}`, { method: "PUT", body: { currentPassword, password } });
