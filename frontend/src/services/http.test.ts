import { http, HttpResponse } from "msw";
import { afterEach, describe, expect, it, vi } from "vitest";
import { API, server } from "../test/server";
import { ApiError, onSessionExpired, request } from "./http";
import { session } from "./session";

describe("request", () => {
  it("sends the session and JSON", async () => {
    session.save({ token: "good", userId: "7" });
    let seen: Request | undefined;
    server.use(
      http.post(`${API}/things`, ({ request: sent }) => {
        seen = sent.clone();
        return HttpResponse.json({ id: 1 }, { status: 201 });
      }),
    );

    await expect(request("/things", { method: "POST", body: { a: 1 } })).resolves.toEqual({ id: 1 });

    expect(seen?.headers.get("Authorization")).toBe("Bearer good");
    expect(await seen?.json()).toEqual({ a: 1 });
  });

  it("lets the browser set the type of a form", async () => {
    let type: string | null = null;
    server.use(
      http.put(`${API}/photo`, ({ request: sent }) => {
        type = sent.headers.get("Content-Type");
        return new HttpResponse(null, { status: 204 });
      }),
    );

    await expect(request("/photo", { method: "PUT", body: new FormData() })).resolves.toBeNull();

    expect(type).toMatch(/^multipart\/form-data; boundary=/);
  });

  it("keeps the detail and the field errors of a problem", async () => {
    server.use(
      http.get(`${API}/things`, () =>
        HttpResponse.json({ detail: "Revisá los datos", errors: { email: "Ya existe" } }, { status: 400 }),
      ),
    );

    const error = await request("/things").catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 400, message: "Revisá los datos", fields: { email: "Ya existe" } });
  });

  it("does not show a broken body to the person", async () => {
    server.use(http.get(`${API}/things`, () => new HttpResponse("<html>", { status: 502 })));

    await expect(request("/things")).rejects.toMatchObject({ status: 502, message: "Algo salió mal. Probá de nuevo." });
  });

  it("does not close a newer session because of a late answer", async () => {
    const expired = vi.fn();
    const stop = onSessionExpired(expired);
    session.save({ token: "old", userId: "7" });
    server.use(
      http.get(`${API}/things`, () => {
        session.save({ token: "new", userId: "7" });
        return new HttpResponse(null, { status: 401 });
      }),
    );

    await expect(request("/things")).rejects.toMatchObject({ status: 401 });

    expect(expired).not.toHaveBeenCalled();
    stop();
  });
});

describe("pictureUrl", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it.each([
    ["https://api.example.com/v1/api", "https://api.example.com/v1/api/images/3"],
    ["/v1/api", `${location.origin}/v1/api/images/3`],
  ])("finds an uploaded picture when the API is at %s", async (api, expected) => {
    vi.stubEnv("VITE_API_URL", api);
    vi.resetModules();
    const { pictureUrl } = await import("./http");

    expect(pictureUrl("/v1/api/images/3")).toBe(expected);
    expect(pictureUrl("/spaces/ceibo.svg")).toBe("/spaces/ceibo.svg");
  });
});
