import type { AdminReservation, AdminSpace, SpaceData } from "../types/Admin";
import type { Space } from "../types/Space";
import { request } from "./http";

export const fetchDaySpaces = (day: string, signal?: AbortSignal) => request<AdminSpace[]>(`/admin/workspaces?date=${day}`, { signal });

export const fetchDayReservations = (day: string, signal?: AbortSignal) =>
  request<AdminReservation[]>(`/admin/reservations?date=${day}`, { signal });

export const createSpace = (space: SpaceData) => request<Space>("/workspaces", { method: "POST", body: space });

export const updateSpace = (id: number, space: SpaceData) => request<Space>(`/workspaces/${id}`, { method: "PUT", body: space });

export const setHidden = (id: number, hidden: boolean) =>
  request<Space>(`/admin/workspaces/${id}/visibility`, { method: "PUT", body: { hidden } });

export const deleteSpace = (id: number) => request<null>(`/workspaces/${id}`, { method: "DELETE" });

export const addPicture = (id: number, picture: File) => {
  const body = new FormData();
  body.append("images", picture);
  return request<Space>(`/workspaces/${id}/images`, { method: "POST", body });
};

/** The ones that stay, in order. */
export const arrangePictures = (id: number, images: string[]) =>
  request<Space>(`/workspaces/${id}/images`, { method: "PUT", body: { images } });
