import { session } from "./session";

const API_URL = (import.meta.env.VITE_API_URL ?? "http://localhost:8080/v1/api").replace(/\/$/, "");

/** An uploaded picture comes as a path of the API; a drawing of the demo, as one of this site, which can be in a folder. */
export function pictureUrl(path: string) {
  if (path.startsWith("/v1/api/")) return new URL(path, new URL(API_URL, location.href)).href;
  return path.startsWith("/") ? import.meta.env.BASE_URL + path.slice(1) : path;
}

/** `status` 0 means the server could not be reached. */
export class ApiError extends Error {
  readonly status: number;
  readonly fields: Record<string, string>;

  constructor(status: number, message: string, fields: Record<string, string> = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fields = fields;
  }
}

type ExpiredListener = () => void;
const expiredListeners = new Set<ExpiredListener>();

/** Runs when the server stops accepting the session. Returns how to unsubscribe. */
export const onSessionExpired = (listener: ExpiredListener) => {
  expiredListeners.add(listener);
  return () => {
    expiredListeners.delete(listener);
  };
};

interface Options {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  /** An object goes as JSON; FormData goes as it is. */
  body?: object;
  signal?: AbortSignal;
}

export async function request<T>(path: string, { method = "GET", body, signal }: Options = {}): Promise<T> {
  const headers = new Headers({ Accept: "application/json" });
  const token = session.read()?.token;
  if (token) headers.set("Authorization", `Bearer ${token}`);
  const isForm = body instanceof FormData;
  if (body && !isForm) headers.set("Content-Type", "application/json");

  let response: Response;
  try {
    response = await fetch(API_URL + path, {
      method,
      headers,
      signal,
      body: isForm ? body : body && JSON.stringify(body),
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new ApiError(0, "No pudimos conectar con el servidor. Probá de nuevo en un momento.");
  }

  const data = await readJson(response);
  if (response.ok) return data as T;

  // Only if that session is still the current one: a late answer must not close a newer one
  if (response.status === 401 && token && session.read()?.token === token) {
    expiredListeners.forEach((listener) => listener());
  }
  const problem = (data ?? {}) as { detail?: string; errors?: Record<string, string> };
  throw new ApiError(response.status, problem.detail ?? "Algo salió mal. Probá de nuevo.", problem.errors);
}

async function readJson(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}
