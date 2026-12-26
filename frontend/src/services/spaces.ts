import type { Page, Review, Slot, Space } from "../types/Space";
import { request } from "./http";

export const searchSpaces = (search: URLSearchParams, signal?: AbortSignal) =>
  request<Page<Space>>(`/workspaces?${search}`, { signal });

export const fetchCities = (signal?: AbortSignal) => request<string[]>("/workspaces/cities", { signal });

export const fetchAvailability = (id: number, day: string, signal?: AbortSignal) =>
  request<Slot[]>(`/workspaces/${id}/availability?date=${day}`, { signal });

export const fetchSpace = (id: string, signal?: AbortSignal) => request<Space>(`/workspaces/${id}`, { signal });

export const fetchReviews = (id: number, signal?: AbortSignal) => request<Review[]>(`/workspaces/${id}/reviews`, { signal });
