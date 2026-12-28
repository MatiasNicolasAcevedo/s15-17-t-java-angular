/**
 * The API of the online demo: answers in the browser what the server would, and sends nothing.
 * It repeats the rules and messages of the services in backend/coworkProject; it is not security.
 * Only the demo has it (`npm run build:demo`). A rule that changes there, changes here.
 */
import type { AdminReservation, AdminSpace, SpaceData } from "../types/Admin";
import type { Amenity, Page, Reservation, Review, Space, WeekDay } from "../types/Space";
import type { User } from "../types/User";
import { storePicture } from "./pictures";
import { AMENITIES } from "./seed";
import { Problem, check, invalid } from "./problem";
import { newCode, priceOf } from "./reservations";
import { MAX_DAYS_AHEAD, MIN_DURATION, availability, hasRoom, isBookable, openHours, seatMap } from "./seats";
import { readState, saveState, type State, type StoredReservation, type StoredSpace, type StoredUser } from "./store";
import { isDay, now, toMinutes, weekDay } from "./time";

const BASE = "/v1/api";
const DEMO_PASSWORD = "Demo1234!";
const INVALID_VALUE = "Ese valor no es válido.";
const MAX_PICTURES = 8;
const LATEST_REVIEWS = 20;

const DAYS: WeekDay[] = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY", "SUNDAY"];

type Body = Record<string, unknown>;

interface Call {
  /** What a route changes here is saved when it answers without a problem. */
  state: State;
  user: StoredUser;
  id: number;
  query: URLSearchParams;
  body: Body;
  form: FormData;
}

// ---------- Answers

const toUser = ({ id_user, email, fullName, profilePicture, role }: StoredUser): User => ({ id_user, email, fullName, profilePicture, role });

function toSpace(state: State, space: StoredSpace): Space {
  const ratings = state.reservations.flatMap(({ spaceId, review }) => (spaceId === space.id && review ? [review.rating] : []));
  const average = ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length;
  return { ...space, rating: ratings.length ? Math.round(average * 10) / 10 : null, reviews: ratings.length };
}

function toReservation(state: State, reservation: StoredReservation): Reservation {
  const { startTime, endTime, status, review } = reservation;
  const { id, name, city, address, images } = state.spaces.find((space) => space.id === reservation.spaceId)!;
  return {
    id: reservation.id,
    code: reservation.code,
    workspace: { id, name, city, address, image: images[0] ?? null },
    startTime,
    endTime,
    numberOfPeople: reservation.numberOfPeople,
    hourlyPrice: reservation.hourlyPrice,
    total: reservation.total,
    status,
    createdAt: reservation.createdAt,
    cancellable: status === "CONFIRMED" && now() < startTime,
    reviewable: status === "CONFIRMED" && now() >= endTime && !review,
    review: review && { rating: review.rating, comment: review.comment },
  };
}

/** The first name and an initial. */
function shortName(fullName: string) {
  const names = fullName.trim().split(/\s+/);
  return names.length === 1 ? names[0] : `${names[0]} ${[...names[names.length - 1]][0]}.`;
}

// ---------- What is asked for

const notFound = (what: string) => new Problem(404, `No encontramos ${what}.`);
const forbidden = () => new Problem(403, "No tenés permiso para hacer esto.");

const findSpace = ({ state, id }: Call) => {
  const space = state.spaces.find((other) => other.id === id);
  if (!space) throw notFound("ese espacio");
  return space;
};

const findOwnReservation = ({ state, user, id }: Call) => {
  const reservation = state.reservations.find((other) => other.id === id);
  if (!reservation) throw notFound("esa reserva");
  if (reservation.userId !== user.id_user) throw forbidden();
  return reservation;
};

const findSelf = ({ user, id }: Call) => {
  if (user.id_user !== id) throw forbidden();
  return user;
};

function readDay(query: URLSearchParams) {
  const day = query.get("date") ?? "";
  if (!isDay(day) || day < "2000") throw invalid({ date: "Esa fecha no es válida." });
  return day;
}

const text = (body: Body, field: string) => (typeof body[field] === "string" ? body[field] : "");

// ---------- Accounts

const newSecret = async (password: string) => {
  const salt = crypto.randomUUID();
  return { salt, hash: await digest(salt + password) };
};

async function digest(value: string) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(bytes)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

const isPasswordOf = async ({ password: secret }: StoredUser, password: string) =>
  secret ? (await digest(secret.salt + password)) === secret.hash : password === DEMO_PASSWORD;

const newPassword = (password: string, missing: string): [boolean, string][] => [
  [!password.trim(), missing],
  [password.length < 6 || password.length > 72, "La contraseña debe tener entre 6 y 72 caracteres."],
  [
    !/^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]+$/.test(password),
    "Usá al menos una mayúscula, un número y uno de estos signos: @ $ ! % * ? &",
  ],
];

const nameRules = (name: string): [boolean, string][] => [
  [!name.trim(), "Ingresá tu nombre."],
  [name.length > 50, "El nombre no puede tener más de 50 caracteres."],
  [!/^[\p{L}\p{M}][\p{L}\p{M} .'’-]*$/u.test(name), "El nombre solo puede tener letras y espacios."],
];

const tokenOf = (user: User) => `demo-${user.id_user}`;

const findByEmail = (state: State, email: string) => state.users.find((user) => user.email.toLowerCase() === email.toLowerCase());

async function login({ state, body }: Call) {
  const email = text(body, "email");
  const password = text(body, "password");
  check({ email: [[!email.trim(), "Ingresá tu email."]], password: [[!password.trim(), "Ingresá tu contraseña."]] });
  const user = findByEmail(state, email.trim());
  if (!user || !(await isPasswordOf(user, password))) throw new Problem(401, "El email o la contraseña no son correctos.");
  return { token: tokenOf(user), email: user.email, id_user: user.id_user, fullName: user.fullName };
}

async function register({ state, body }: Call) {
  const email = text(body, "email");
  const password = text(body, "password");
  const fullName = text(body, "fullName");
  check({
    email: [
      [!email.trim(), "Ingresá tu email."],
      [email.length > 50, "El email no puede tener más de 50 caracteres."],
      [!/^[^\s\p{Cc}@]+@[^\s\p{Cc}@]+\.[a-zA-Z]{2,}$/u.test(email), "Ingresá un email válido."],
    ],
    password: newPassword(password, "Ingresá una contraseña."),
    fullName: nameRules(fullName),
  });
  if (findByEmail(state, email)) throw new Problem(409, "Ya hay una cuenta con ese email.");
  const user: StoredUser = {
    id_user: state.nextId++, email: email.toLowerCase(), fullName: fullName.trim(), profilePicture: null, role: "USER",
    password: await newSecret(password),
  };
  state.users.push(user);
  return { token: tokenOf(user), email: user.email, id: user.id_user, fullName: user.fullName };
}

function getUser({ state, user, id }: Call) {
  if (user.id_user !== id && user.role !== "ADMIN") throw forbidden();
  const found = state.users.find((other) => other.id_user === id);
  if (!found) throw notFound("ese usuario");
  return toUser(found);
}

async function updateUser(call: Call) {
  const user = findSelf(call);
  const fullName = call.form.get("fullName");
  const picture = call.form.get("profilePicture");
  if (typeof fullName === "string") {
    check({ fullName: nameRules(fullName.trim()) });
    user.fullName = fullName.trim();
  }
  if (picture instanceof File) user.profilePicture = await storePicture(picture);
  return toUser(user);
}

async function changePassword(call: Call) {
  const user = findSelf(call);
  const current = text(call.body, "currentPassword");
  const password = text(call.body, "password");
  check({
    currentPassword: [[!current.trim(), "Ingresá tu contraseña actual."]],
    password: newPassword(password, "Ingresá una contraseña nueva."),
  });
  if (!(await isPasswordOf(user, current))) throw invalid({ currentPassword: "No es tu contraseña actual." });
  if (password === current) throw invalid({ password: "Elegí una contraseña distinta de la actual." });
  user.password = await newSecret(password);
  return toUser(user);
}

// ---------- Spaces

/** Lower case and without accents: «cordoba» finds «Córdoba». */
const plain = (value: string) => value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

const byName = (one: StoredSpace, other: StoredSpace) => one.name.localeCompare(other.name, "es") || one.id - other.id;

function searchSpaces({ state, query }: Call): Page<Space> {
  const number = (name: string, fallback: number, min: number, max = Infinity) => {
    const value = Number(query.get(name) || fallback);
    if (!Number.isInteger(value) || value < min || value > max) throw invalid({ [name]: INVALID_VALUE });
    return value;
  };
  const people = number("people", 1, 1);
  const page = number("page", 0, 0);
  const size = number("size", 12, 1, 50);
  const maxPrice = Number(query.get("maxPrice") || Infinity);
  if (Number.isNaN(maxPrice) || maxPrice < 0) throw invalid({ maxPrice: INVALID_VALUE });
  const amenities = (query.get("amenities") ?? "").split(",").filter(Boolean);
  if (!amenities.every((amenity) => AMENITIES.includes(amenity as Amenity))) throw invalid({ amenities: INVALID_VALUE });
  const day = query.get("date") ? readDay(query) : null;
  const city = plain((query.get("city") ?? "").trim());
  const words = plain((query.get("q") ?? "").trim());

  const found = state.spaces
    .filter((space) =>
      !space.hidden
      && space.capacity >= people
      && (!city || plain(space.city) === city)
      && (!words || [space.name, space.city, space.address, space.description].some((field) => plain(field).includes(words)))
      && space.hourlyPrice <= maxPrice
      && amenities.every((amenity) => space.amenities.includes(amenity as Amenity))
      && (!day || hasRoom(space, state.reservations, day, people)))
    .sort(byName);
  return { items: found.slice(page * size, (page + 1) * size).map((space) => toSpace(state, space)), page, size, total: found.length };
}

const cities = ({ state }: Call) =>
  [...new Set(state.spaces.filter(({ hidden }) => !hidden).map(({ city }) => city))].sort((one, other) => one.localeCompare(other, "es"));

function reviewsOf(call: Call): Review[] {
  const space = findSpace(call);
  return call.state.reservations
    .flatMap(({ id, spaceId, userId, review }) => (spaceId === space.id && review ? [{ id, userId, ...review }] : []))
    .sort((one, other) => other.createdAt.localeCompare(one.createdAt) || other.id - one.id)
    .slice(0, LATEST_REVIEWS)
    .map(({ userId, ...review }) => ({ ...review, author: shortName(call.state.users.find(({ id_user }) => id_user === userId)!.fullName) }));
}

const hasControl = (value: string) => /\p{Cc}/u.test(value);

function readSpace(body: Body): Omit<StoredSpace, "id" | "images" | "hidden"> {
  const data = body as unknown as SpaceData;
  const { hourlyPrice, capacity, openDays, openingTime, closingTime, amenities } = data;
  // Of another type, such as 2.5 seats, it does not get to the rest of the rules
  if (capacity !== null && !Number.isInteger(capacity)) throw invalid({ capacity: INVALID_VALUE });
  const line = (value: string, max: number, missing: string, tooLong: string): [boolean, string][] => [
    [!value.trim(), missing],
    [value.length > max, `${tooLong} no puede tener más de ${max} caracteres.`],
    [hasControl(value), "Hay caracteres que no se pueden usar."],
  ];
  check({
    name: line(data.name, 80, "Ingresá el nombre.", "El nombre"),
    city: line(data.city, 60, "Ingresá la ciudad.", "La ciudad"),
    address: line(data.address, 120, "Ingresá la dirección.", "La dirección"),
    description: line(data.description, 1000, "Contá cómo es el espacio.", "La descripción").slice(0, 2),
    hourlyPrice: [
      [hourlyPrice === null, "Ingresá el precio por hora."],
      [hourlyPrice! < 1, "El precio tiene que ser de al menos $ 1."],
      [hourlyPrice! > 1_000_000, "El precio no puede pasar de $ 1.000.000."],
      [!/^\d+(\.\d{1,2})?$/.test(String(hourlyPrice)), "El precio puede tener hasta dos decimales."],
    ],
    capacity: [
      [capacity === null, "Ingresá cuántos lugares hay."],
      [capacity! < 1, "Tiene que haber al menos un lugar."],
      [capacity! > 500, "No puede haber más de 500 lugares."],
    ],
    openDays: [[!openDays.length, "Elegí al menos un día."]],
    openingTime: [[!openingTime, "Elegí a qué hora abre."]],
    closingTime: [[!closingTime, "Elegí a qué hora cierra."]],
  });
  for (const [field, time] of Object.entries({ openingTime, closingTime })) {
    if (toMinutes(time) % 30) throw invalid({ [field]: "Los horarios van de media en media hora." });
  }
  if (toMinutes(closingTime) - toMinutes(openingTime) < MIN_DURATION) {
    throw invalid({ closingTime: "Tiene que cerrar al menos una hora después de abrir." });
  }
  const withSeconds = (time: string) => `${time.slice(0, 5)}:00`;
  return {
    name: data.name.trim(), city: data.city.trim(), address: data.address.trim(), description: data.description.trim(),
    hourlyPrice: hourlyPrice!, capacity: capacity!,
    openDays: DAYS.filter((day) => openDays.includes(day)),
    amenities: AMENITIES.filter((amenity) => amenities.includes(amenity)),
    openingTime: withSeconds(openingTime), closingTime: withSeconds(closingTime),
  };
}

function createSpace({ state, body }: Call) {
  const space: StoredSpace = { ...readSpace(body), id: state.nextId, images: [], hidden: false };
  state.nextId++;
  state.spaces.push(space);
  return toSpace(state, space);
}

function updateSpace(call: Call) {
  const data = readSpace(call.body);
  return toSpace(call.state, Object.assign(findSpace(call), data));
}

async function addPictures(call: Call) {
  const space = findSpace(call);
  const pictures = call.form.getAll("images") as File[];
  if (space.images.length + pictures.length > MAX_PICTURES) {
    throw new Problem(409, `Un espacio puede tener hasta ${MAX_PICTURES} fotos. Quitá alguna antes.`);
  }
  space.images.push(...(await Promise.all(pictures.map(storePicture))));
  return toSpace(call.state, space);
}

function arrangePictures(call: Call) {
  const space = findSpace(call);
  const images = call.body.images as string[];
  if (!images.every((image) => space.images.includes(image)) || new Set(images).size !== images.length) {
    throw invalid({ images: "Las fotos cambiaron mientras tanto. Volvé a cargar la página." });
  }
  space.images = images;
  return toSpace(call.state, space);
}

function setHidden(call: Call) {
  const space = findSpace(call);
  space.hidden = call.body.hidden === true;
  return toSpace(call.state, space);
}

function deleteSpace(call: Call) {
  const space = findSpace(call);
  if (call.state.reservations.some(({ spaceId }) => spaceId === space.id)) {
    throw new Problem(409, "No se puede borrar un espacio que tiene reservas. Podés ocultarlo.");
  }
  call.state.spaces.splice(call.state.spaces.indexOf(space), 1);
  return null;
}

// ---------- Reservations

const withSeconds = (time: string) => (time.length === 16 ? `${time}:00` : time);

function checkTime(space: StoredSpace, start: string, end: string) {
  const reject = (detail: string) => new Problem(400, detail);
  const [from, to] = [toMinutes(start), toMinutes(end)];
  if (from % 30 || to % 30) throw reject("Los horarios van de media en media hora.");
  if (start.slice(0, 10) !== end.slice(0, 10)) throw reject("La reserva tiene que empezar y terminar el mismo día.");
  if (to - from < MIN_DURATION) throw reject("La reserva tiene que durar al menos una hora.");
  if (start < now()) throw reject("Ese horario ya pasó.");
  if (!isBookable(start)) throw reject(`Se puede reservar hasta ${MAX_DAYS_AHEAD} días antes.`);
  if (!space.openDays.includes(weekDay(start.slice(0, 10))) || from < toMinutes(space.openingTime) || to > toMinutes(space.closingTime)) {
    throw reject("El espacio está cerrado en ese horario.");
  }
}

function book({ state, user, body }: Call) {
  const startTime = withSeconds(text(body, "startTime"));
  const endTime = withSeconds(text(body, "endTime"));
  const people = body.numberOfPeople as number;
  for (const [field, time] of Object.entries({ startTime, endTime })) {
    if (!isDay(time.slice(0, 10)) || !/T([01]\d|2[0-3]):[0-5]\d:00$/.test(time)) throw invalid({ [field]: INVALID_VALUE });
  }
  if (!Number.isInteger(people)) throw invalid({ numberOfPeople: INVALID_VALUE });
  check({ numberOfPeople: [[people < 1, "Tiene que ser al menos una persona."]] });

  const space = state.spaces.find(({ id }) => id === body.workspaceId);
  if (!space) throw notFound("ese espacio");
  if (space.hidden) throw new Problem(409, "Este espacio ya no recibe reservas.");
  checkTime(space, startTime, endTime);
  const seats = seatMap(space, state.reservations, startTime.slice(0, 10), toMinutes(startTime), toMinutes(endTime));
  if (!seats.every(({ freeSeats }) => freeSeats >= people)) {
    throw new Problem(409, "No quedan lugares para esa cantidad de personas en ese horario.");
  }
  const reservation: StoredReservation = {
    id: state.nextId++,
    code: newCode(state.reservations),
    spaceId: space.id,
    userId: user.id_user,
    startTime,
    endTime,
    numberOfPeople: people,
    hourlyPrice: space.hourlyPrice,
    total: priceOf(space.hourlyPrice, people, startTime, endTime),
    status: "CONFIRMED",
    createdAt: new Date().toISOString(),
    review: null,
  };
  state.reservations.push(reservation);
  return toReservation(state, reservation);
}

const myReservations = ({ state, user }: Call) =>
  state.reservations
    .filter(({ userId }) => userId === user.id_user)
    .sort((one, other) => other.startTime.localeCompare(one.startTime) || other.id - one.id)
    .map((reservation) => toReservation(state, reservation));

function cancel(call: Call) {
  const reservation = findOwnReservation(call);
  if (reservation.status === "CONFIRMED" && now() >= reservation.startTime) {
    throw new Problem(409, "La reserva ya empezó y no se puede cancelar.");
  }
  reservation.status = "CANCELLED";
  return null;
}

function review(call: Call) {
  const rating = call.body.rating as number;
  const comment = text(call.body, "comment");
  check({
    rating: [
      [!Number.isInteger(rating), "Elegí un puntaje."],
      [rating < 1 || rating > 5, "El puntaje va de 1 a 5."],
    ],
    comment: [[comment.length > 500, "El comentario no puede tener más de 500 caracteres."]],
  });
  const reservation = findOwnReservation(call);
  if (reservation.review) throw new Problem(409, "Ya opinaste sobre esta reserva.");
  if (!toReservation(call.state, reservation).reviewable) {
    throw new Problem(409, "Se puede opinar cuando la reserva termina, si no la cancelaste.");
  }
  reservation.review = { rating, comment: comment.trim() || null, createdAt: new Date().toISOString() };
  return toReservation(call.state, reservation);
}

// ---------- Panel

function daySpaces({ state, query }: Call): AdminSpace[] {
  const day = readDay(query);
  return [...state.spaces].sort(byName).map((space) => {
    const own = state.reservations.filter(({ spaceId }) => spaceId === space.id);
    return {
      ...toSpace(state, space),
      slots: openHours(space, own, day).map(({ start, end, freeSeats }) => ({ start, end, takenSeats: space.capacity - freeSeats })),
      upcoming: own.filter(({ status, endTime }) => status === "CONFIRMED" && endTime > now()).length,
      deletable: !own.length,
    };
  });
}

function dayReservations({ state, query }: Call): AdminReservation[] {
  const day = readDay(query);
  return state.reservations
    .filter(({ startTime }) => startTime.startsWith(day))
    .sort((one, other) => one.startTime.localeCompare(other.startTime) || one.id - other.id)
    .map((reservation) => {
      const { id_user: id, fullName, email } = state.users.find((user) => user.id_user === reservation.userId)!;
      return { ...toReservation(state, reservation), user: { id, fullName, email } };
    });
}

// ---------- Requests

type Access = "anyone" | "session" | "admin";
type Route = [method: string, path: string, access: Access, answer: (call: Call) => unknown, status?: number];

/** The first one that matches. `:id` is a number. */
const ROUTES: Route[] = [
  ["POST", "/auth/login", "anyone", login],
  ["POST", "/auth/register", "anyone", register, 201],
  ["GET", "/user/getUserById/:id", "session", getUser],
  ["PUT", "/user/updateUser/:id", "session", updateUser],
  ["PUT", "/user/changeUserPassword/:id", "session", changePassword],
  ["GET", "/workspaces", "anyone", searchSpaces],
  ["GET", "/workspaces/cities", "anyone", cities],
  ["GET", "/workspaces/:id", "anyone", (call) => toSpace(call.state, findSpace(call))],
  ["GET", "/workspaces/:id/reviews", "anyone", reviewsOf],
  ["GET", "/workspaces/:id/availability", "anyone", (call) => {
    const day = readDay(call.query);
    return availability(findSpace(call), call.state.reservations, day);
  }],
  ["POST", "/workspaces", "admin", createSpace, 201],
  ["PUT", "/workspaces/:id", "admin", updateSpace],
  ["DELETE", "/workspaces/:id", "admin", deleteSpace, 204],
  ["POST", "/workspaces/:id/images", "admin", addPictures],
  ["PUT", "/workspaces/:id/images", "admin", arrangePictures],
  ["GET", "/admin/workspaces", "admin", daySpaces],
  ["GET", "/admin/reservations", "admin", dayReservations],
  ["PUT", "/admin/workspaces/:id/visibility", "admin", setHidden],
  ["POST", "/reservations", "session", book, 201],
  ["GET", "/reservations/mine", "session", myReservations],
  ["DELETE", "/reservations/:id", "session", cancel, 204],
  ["POST", "/reservations/:id/review", "session", review, 201],
];

const findRoute = (method: string, path: string) => {
  for (const route of ROUTES) {
    const match = route[0] === method && new RegExp(`^${route[1].replace(":id", "(\\d+)")}$`).exec(path);
    if (match) return { route, id: Number(match[1]) };
  }
  throw new Problem(404, "No encontramos lo que buscás.");
};

function save(state: State) {
  try {
    saveState(state);
  } catch {
    throw new Problem(507, "Tu navegador no tiene lugar para guardar más. Tocá «Empezar de cero» o quitá alguna foto.");
  }
}

async function answer(address: string, { method = "GET", headers, body }: RequestInit) {
  const { pathname, searchParams: query } = new URL(address, "http://demo.local");
  try {
    const { route, id } = findRoute(method, pathname);
    const [, , access, run, status = 200] = route;
    const state = readState();
    const token = new Headers(headers).get("Authorization")?.replace("Bearer ", "");
    const user = state.users.find((other) => tokenOf(other) === token);
    if (access !== "anyone" && !user) throw new Problem(401, "Iniciá sesión para continuar.");
    if (access === "admin" && user?.role !== "ADMIN") throw forbidden();
    const data = await run({
      state,
      id,
      query,
      // Only the routes for anyone run without a user, and they do not look at it
      user: user!,
      body: typeof body === "string" ? (JSON.parse(body) as Body) : {},
      form: body instanceof FormData ? body : new FormData(),
    });
    if (method !== "GET") save(state);
    return data === null ? new Response(null, { status }) : Response.json(data, { status });
  } catch (error) {
    if (!(error instanceof Problem)) throw error;
    const { status, message: detail, errors } = error;
    return Response.json({ status, detail, errors }, { status, headers: { "Content-Type": "application/problem+json" } });
  }
}

/** From here on, the requests to the API are answered in the browser. Returns how to stop. */
export function installDemoApi() {
  const realFetch = window.fetch;
  // One at a time, like the locks of the database: none writes over what another one did
  let previous: Promise<unknown> = Promise.resolve();
  window.fetch = async (input, init = {}) => {
    if (typeof input !== "string" || !input.startsWith(`${BASE}/`)) return realFetch.call(window, input, init);
    const response = previous.then(() => answer(input.slice(BASE.length), init));
    previous = response.catch(() => undefined);
    const answered = await response;
    init.signal?.throwIfAborted();
    return answered;
  };
  return () => {
    window.fetch = realFetch;
  };
}
