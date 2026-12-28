import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { AdminReservation, AdminSpace } from "../types/Admin";
import type { Page, Reservation, Review, Slot, Space } from "../types/Space";
import type { User } from "../types/User";
import { installDemoApi } from "./api";
import { resetDemo } from "./store";

/** Monday 28 December 2026, 11:30 in Córdoba. The demo fills two weeks: after them, every seat is free. */
const NOW = new Date("2026-12-28T14:30:00Z");
const QUIET = "2027-01-14";

interface Problem {
  status: number;
  detail: string;
  errors?: Record<string, string>;
}

const stay = { workspaceId: 1, startTime: `${QUIET}T10:00`, endTime: `${QUIET}T12:30`, numberOfPeople: 3 };
const galpon = {
  name: " Galpón Ceibo ", city: "Rosario", address: "Mitre 1200", description: "Luminoso.", hourlyPrice: 2800.5, capacity: 10,
  openDays: ["FRIDAY", "MONDAY"], openingTime: "08:00", closingTime: "12:00", amenities: ["COFFEE", "WIFI"],
};

let uninstall: () => void;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"], now: NOW });
  uninstall = installDemoApi();
});

afterEach(() => {
  uninstall();
  vi.useRealTimers();
});

async function send<T = Problem>(method: string, path: string, body?: object, token?: string) {
  const response = await fetch(`/v1/api${path}`, {
    method,
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: body instanceof FormData ? body : body && JSON.stringify(body),
  });
  const text = await response.text();
  return { status: response.status, data: (text ? JSON.parse(text) : null) as T };
}

const logIn = async (who: string, password = "Demo1234!") =>
  (await send<{ token: string }>("POST", "/auth/login", { email: who.includes("@") ? who : `${who}@woodwork.local`, password })).data.token;

const form = (field: string, value: string | File) => {
  const data = new FormData();
  data.set(field, value);
  return data;
};

describe("accounts", () => {
  it("registers, logs in and changes the password without keeping it readable", async () => {
    const { status, data } = await send<{ token: string; id: number }>("POST", "/auth/register", {
      email: "Ana@example.com", password: "Secreta1!", fullName: "Ana Paz",
    });
    expect(status).toBe(201);
    expect(JSON.stringify(localStorage)).not.toContain("Secreta1!");
    const change = (currentPassword: string, password: string) =>
      send("PUT", `/user/changeUserPassword/${data.id}`, { currentPassword, password }, data.token);

    expect((await change("Otra1234!", "Nueva123!")).data.errors).toEqual({ currentPassword: "No es tu contraseña actual." });
    expect((await change("Secreta1!", "Secreta1!")).data.errors).toHaveProperty("password");
    expect((await change("Secreta1!", "Nueva123!")).status).toBe(200);
    expect((await send("POST", "/auth/login", { email: "ana@example.com", password: "Secreta1!" })).status).toBe(401);
    expect(await logIn("ANA@example.com", "Nueva123!")).toBe(data.token);
  });

  it("explains what is wrong with a new account", async () => {
    const register = (email: string, password: string, fullName: string) => send("POST", "/auth/register", { email, password, fullName });

    expect((await register("mal", "corta", "R2")).data.errors).toEqual({
      email: "Ingresá un email válido.",
      password: "La contraseña debe tener entre 6 y 72 caracteres.",
      fullName: "El nombre solo puede tener letras y espacios.",
    });
    expect((await register("VERA@woodwork.local", "Secreta1!", "Vera")).status).toBe(409);
  });

  it("lets each person change only their own profile", async () => {
    const vera = await logIn("vera");

    expect((await send<User>("PUT", "/user/updateUser/2", form("fullName", " Vera Luz "), vera)).data.fullName).toBe("Vera Luz");
    expect((await send("PUT", "/user/updateUser/3", form("fullName", "Otra"), vera)).status).toBe(403);
    expect((await send("GET", "/user/getUserById/3", undefined, vera)).status).toBe(403);
    expect((await send<User>("GET", "/user/getUserById/3", undefined, await logIn("admin"))).data).toEqual({
      id_user: 3, email: "bruno@woodwork.local", fullName: "Bruno Sosa", profilePicture: null, role: "USER",
    });
  });

  it("asks for a session, and for the right role", async () => {
    expect((await send("GET", "/reservations/mine")).status).toBe(401);
    expect((await send("GET", "/reservations/mine", undefined, "demo-999")).status).toBe(401);
    expect((await send("POST", "/workspaces", galpon, await logIn("vera"))).status).toBe(403);
    expect((await send("GET", "/unknown")).status).toBe(404);
  });
});

describe("searching", () => {
  const search = async (query: string) => (await send<Page<Space>>("GET", `/workspaces?${query}`)).data;

  it("finds by city, words, price, services and room on a day", async () => {
    expect((await search("")).total).toBe(10);
    expect((await search("city=cordoba&q=LIMONERO")).items.map(({ name }) => name)).toEqual(["Casa Roble"]);
    expect((await search("maxPrice=3000")).items.every(({ hourlyPrice }) => hourlyPrice <= 3000)).toBe(true);
    expect((await search("amenities=QUIET_ZONE,PATIO")).items.every(({ amenities }) => amenities.includes("PATIO"))).toBe(true);
    expect((await search(`date=${QUIET}&people=12`)).items.map(({ name }) => name)).toContain("Casa Roble");
    expect((await search("date=2026-12-20")).total).toBe(0);
    expect(await search("size=3&page=3")).toMatchObject({ page: 3, size: 3, total: 10, items: [{}] });
  });

  it.each(["people=0", "size=51", "maxPrice=x", "amenities=NADA", "date=2026-02-30"])("refuses %s", async (query) => {
    expect((await send("GET", `/workspaces?${query}`)).status).toBe(400);
  });

  it("gives the cities, and the reviews without the whole name", async () => {
    expect((await send<string[]>("GET", "/workspaces/cities")).data).toEqual(["Buenos Aires", "Córdoba", "Rosario", "Villa María"]);
    const reviews = (await send<Review[]>("GET", "/workspaces/1/reviews")).data;
    expect(reviews.map(({ author }) => author)).toEqual(["Lucía F.", "Bruno S."]);
    expect((await send<Space>("GET", "/workspaces/1")).data).toMatchObject({ rating: 4.5, reviews: 2 });
    expect((await send("GET", "/workspaces/99")).status).toBe(404);
  });
});

describe("booking", () => {
  const seatsAt = async (start: string) =>
    (await send<Slot[]>("GET", `/workspaces/1/availability?date=${QUIET}`)).data.find((slot) => slot.start === start)?.freeSeats;

  it("takes the seats, half hour by half hour, and gives them back", async () => {
    const vera = await logIn("vera");
    const { status, data } = await send<Reservation>("POST", "/reservations", stay, vera);
    expect(status).toBe(201);
    expect(data).toMatchObject({ total: 24000, status: "CONFIRMED", cancellable: true, reviewable: false, workspace: { name: "Casa Roble" } });
    expect([await seatsAt("09:30:00"), await seatsAt("10:00:00"), await seatsAt("12:00:00"), await seatsAt("12:30:00")]).toEqual([12, 9, 9, 12]);

    expect((await send("POST", "/reservations", { ...stay, numberOfPeople: 10 }, vera)).status).toBe(409);
    expect((await send("DELETE", `/reservations/${data.id}`, undefined, await logIn("admin"))).status).toBe(403);
    expect((await send("DELETE", `/reservations/${data.id}`, undefined, vera)).status).toBe(204);
    expect((await send("DELETE", `/reservations/${data.id}`, undefined, vera)).status).toBe(204);
    expect(await seatsAt("10:00:00")).toBe(12);
  });

  it("does not give the same seats to two requests at once", async () => {
    const vera = await logIn("vera");
    const both = await Promise.all([1, 2].map(() => send("POST", "/reservations", { ...stay, numberOfPeople: 7 }, vera)));
    expect(both.map(({ status }) => status)).toEqual([201, 409]);
  });

  it.each([
    [{ startTime: `${QUIET}T10:15` }, "Los horarios van de media en media hora."],
    [{ endTime: "2027-01-15T12:00" }, "La reserva tiene que empezar y terminar el mismo día."],
    [{ endTime: `${QUIET}T10:30` }, "La reserva tiene que durar al menos una hora."],
    [{ startTime: "2026-12-28T10:00", endTime: "2026-12-28T12:00" }, "Ese horario ya pasó."],
    [{ startTime: "2027-04-01T10:00", endTime: "2027-04-01T12:00" }, "Se puede reservar hasta 90 días antes."],
    [{ startTime: `${QUIET}T07:00` }, "El espacio está cerrado en ese horario."],
    [{ startTime: "2027-01-17T10:00", endTime: "2027-01-17T12:00" }, "El espacio está cerrado en ese horario."],
  ])("refuses %o", async (change, detail) => {
    expect((await send("POST", "/reservations", { ...stay, ...change }, await logIn("vera"))).data).toMatchObject({ status: 400, detail });
  });

  it("refuses what makes no sense", async () => {
    const vera = await logIn("vera");
    const book = async (change: object) => (await send("POST", "/reservations", { ...stay, ...change }, vera)).status;
    expect(await book({ numberOfPeople: 0 })).toBe(400);
    expect(await book({ numberOfPeople: 1.5 })).toBe(400);
    expect(await book({ startTime: "hoy" })).toBe(400);
    expect(await book({ workspaceId: 99 })).toBe(404);
  });

  it("shows what already passed today without seats", async () => {
    const slots = (await send<Slot[]>("GET", "/workspaces/1/availability?date=2026-12-28")).data;
    expect(slots.filter(({ start }) => start < "11:30:00").every(({ freeSeats }) => freeSeats === 0)).toBe(true);
    expect((await send<Slot[]>("GET", "/workspaces/1/availability?date=2027-01-17")).data).toEqual([]);
  });

  it("takes one review of each past visit", async () => {
    const vera = await logIn("vera");
    const mine = (await send<Reservation[]>("GET", "/reservations/mine", undefined, vera)).data;
    expect(mine.map(({ status, reviewable }) => [status, reviewable])).toEqual([
      ["CANCELLED", false], ["CONFIRMED", false], ["CONFIRMED", true], ["CONFIRMED", true],
    ]);
    const review = (id: number, rating: number | null, comment = " Muy bien ") => send<Reservation>("POST", `/reservations/${id}/review`, { rating, comment }, vera);

    expect((await review(mine[2].id, null)).status).toBe(400);
    expect((await review(mine[1].id, 5)).status).toBe(409);
    expect((await review(mine[2].id, 5)).data.review).toEqual({ rating: 5, comment: "Muy bien" });
    expect((await review(mine[2].id, 5)).status).toBe(409);
    expect((await send("DELETE", `/reservations/${mine[2].id}`, undefined, vera)).status).toBe(409);
    expect((await send("DELETE", "/reservations/99999", undefined, vera)).status).toBe(404);
  });
});

describe("the panel", () => {
  it("counts the people of a day, and says who they are", async () => {
    const admin = await logIn("admin");
    await send("POST", "/reservations", stay, await logIn("vera"));

    const spaces = (await send<AdminSpace[]>("GET", `/admin/workspaces?date=${QUIET}`, undefined, admin)).data;
    expect(spaces).toHaveLength(10);
    const roble = spaces.find(({ id }) => id === 1)!;
    expect(roble.deletable).toBe(false);
    expect(roble.slots.filter(({ takenSeats }) => takenSeats === 3)).toHaveLength(5);

    const reservations = (await send<AdminReservation[]>("GET", `/admin/reservations?date=${QUIET}`, undefined, admin)).data;
    expect(reservations.map(({ user }) => user)).toEqual([{ id: 2, fullName: "Vera Paz", email: "vera@woodwork.local" }]);
    expect((await send("GET", "/admin/reservations?date=x", undefined, admin)).status).toBe(400);
  });

  it("adds a space, changes it, hides it and deletes it", async () => {
    const admin = await logIn("admin");
    const { status, data: created } = await send<Space>("POST", "/workspaces", galpon, admin);
    expect(status).toBe(201);
    expect(created).toMatchObject({
      name: "Galpón Ceibo", openDays: ["MONDAY", "FRIDAY"], amenities: ["WIFI", "COFFEE"], openingTime: "08:00:00", rating: null, images: [],
    });
    const path = `/workspaces/${created.id}`;
    expect((await send<Space>("PUT", path, { ...galpon, capacity: 4 }, admin)).data.capacity).toBe(4);
    expect((await send<Space>("PUT", `/admin${path}/visibility`, { hidden: true }, admin)).data.hidden).toBe(true);
    expect((await send<Page<Space>>("GET", "/workspaces?q=ceibo")).data.total).toBe(0);
    expect((await send("POST", "/reservations", { ...stay, workspaceId: created.id }, admin)).status).toBe(409);
    expect((await send("DELETE", path, undefined, admin)).status).toBe(204);
    expect((await send("GET", path)).status).toBe(404);
    expect((await send("DELETE", "/workspaces/1", undefined, admin)).status).toBe(409);
  });

  it.each([
    [{ capacity: 2.5 }, ["capacity"]],
    [{ name: " ", city: "x".repeat(61), hourlyPrice: null, capacity: null, openDays: [] }, ["name", "city", "hourlyPrice", "capacity", "openDays"]],
    [{ hourlyPrice: 1.234, address: "a\u0007" }, ["address", "hourlyPrice"]],
    [{ openingTime: "08:15" }, ["openingTime"]],
    [{ closingTime: "08:30" }, ["closingTime"]],
  ])("refuses a space with %o", async (change, fields) => {
    const { status, data } = await send("POST", "/workspaces", { ...galpon, ...change }, await logIn("admin"));
    expect([status, Object.keys(data.errors!)]).toEqual([400, fields]);
  });
});

describe("pictures", () => {
  const png = (content = "\x89PNG", name = "foto.png") => new File([Uint8Array.from(content, (letter) => letter.charCodeAt(0))], name);

  beforeEach(() => {
    // jsdom neither reads pictures nor draws them
    vi.stubGlobal("createImageBitmap", vi.fn(async () => ({ width: 2000, height: 1000 })));
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({ fillRect() {}, drawImage() {} } as unknown as null);
    vi.spyOn(HTMLCanvasElement.prototype, "toDataURL").mockImplementation(function (this: HTMLCanvasElement) {
      return `data:image/jpeg;base64,${this.width}x${this.height}`;
    });
    return () => vi.unstubAllGlobals();
  });

  it("keeps up to eight in a space, smaller, in the order of the administrator", async () => {
    const admin = await logIn("admin");
    const add = (picture: File) => send<Space>("POST", "/workspaces/1/images", form("images", picture), admin);
    const { images } = (await add(png())).data;
    expect(images).toHaveLength(3);
    expect(images[2]).toMatch(/^data:image\/jpeg;base64,1000x500#/);

    const arrange = (order: string[]) => send<Space>("PUT", "/workspaces/1/images", { images: order }, admin);
    expect((await arrange([images[2], images[0]])).data.images).toEqual([images[2], images[0]]);
    expect((await arrange([images[1]])).status).toBe(400);
    for (let i = 0; i < 6; i++) await add(png());
    expect((await add(png())).status).toBe(409);
  });

  it("refuses what is not a picture", async () => {
    const vera = await logIn("vera");
    const upload = async (picture: File) => (await send("PUT", "/user/updateUser/2", form("profilePicture", picture), vera)).status;
    expect(await upload(png(""))).toBe(400);
    expect(await upload(png("hola"))).toBe(400);
    expect(await upload(png(`\x89PNG${"x".repeat(5 * 1024 * 1024)}`))).toBe(413);
    vi.mocked(createImageBitmap).mockResolvedValueOnce({ width: 10_000, height: 10_000 } as ImageBitmap);
    expect(await upload(png())).toBe(400);
    vi.mocked(createImageBitmap).mockRejectedValueOnce(new Error("broken"));
    expect(await upload(png())).toBe(400);
    expect(await upload(png())).toBe(200);
  });

  it("says so when the browser has no room left", async () => {
    const vera = await logIn("vera");
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("full", "QuotaExceededError");
    });
    expect((await send("PUT", "/user/updateUser/2", form("profilePicture", png()), vera)).data.detail).toMatch(/no tiene lugar/);
  });
});

describe("the data", () => {
  it("stays between visits, and starts again after a week or on request", async () => {
    const count = async () => (await send<Reservation[]>("GET", "/reservations/mine", undefined, await logIn("vera"))).data.length;
    await send("POST", "/reservations", stay, await logIn("vera"));
    vi.setSystemTime(new Date("2027-01-04T14:30:00Z"));
    expect(await count()).toBe(5);
    vi.setSystemTime(new Date("2027-01-05T14:30:00Z"));
    expect(await count()).toBe(4);

    await send("POST", "/reservations", stay, await logIn("vera"));
    resetDemo();
    expect(await count()).toBe(4);
  });

  it("never seats more people than there are seats", async () => {
    const admin = await logIn("admin");
    for (const day of ["2026-12-28", "2026-12-30", "2027-01-08"]) {
      const spaces = (await send<AdminSpace[]>("GET", `/admin/workspaces?date=${day}`, undefined, admin)).data;
      expect(spaces.every(({ slots, capacity }) => slots.every(({ takenSeats }) => takenSeats <= capacity))).toBe(true);
      expect(spaces.some(({ slots }) => slots.some(({ takenSeats }) => takenSeats > 0))).toBe(true);
    }
  });

  it("leaves the other requests alone", async () => {
    uninstall();
    const real = vi.spyOn(window, "fetch").mockResolvedValue(new Response("real"));
    uninstall = installDemoApi();
    expect(await (await fetch("/spaces/sauce-1.svg")).text()).toBe("real");
    expect(real).toHaveBeenCalledOnce();
  });
});
