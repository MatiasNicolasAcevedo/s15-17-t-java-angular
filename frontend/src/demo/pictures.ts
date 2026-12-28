import { Problem } from "./problem";

const MAX_BYTES = 5 * 1024 * 1024;
const MAX_PIXELS = 40_000_000;
/** Enough for the page of a space, and small enough for the storage of the browser. */
const MAX_SIDE = 1000;

/** By its content, not by its name. */
async function isJpegOrPng(file: File) {
  const start = [...new Uint8Array(await file.slice(0, 4).arrayBuffer())].map((byte) => byte.toString(16).padStart(2, "0")).join("");
  return start.startsWith("ffd8ff") || start === "89504e47";
}

async function decode(file: File) {
  try {
    return await createImageBitmap(file);
  } catch {
    throw new Problem(400, "No pudimos leer la imagen. Probá con otra.");
  }
}

/** The picture as an address that needs no server, made smaller. */
export async function storePicture(file: File) {
  if (!file.size) throw new Problem(400, "La imagen está vacía.");
  if (file.size > MAX_BYTES) throw new Problem(413, "La imagen no puede pesar más de 5 MB.");
  if (!(await isJpegOrPng(file))) throw new Problem(400, "La imagen tiene que ser JPEG o PNG.");
  const image = await decode(file);
  if (image.width * image.height > MAX_PIXELS) {
    throw new Problem(400, "La imagen es demasiado grande. Probá con una de menos de 40 megapíxeles.");
  }
  const scale = Math.min(1, MAX_SIDE / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  const context = canvas.getContext("2d")!;
  // JPEG has no transparency: without a background it would be black
  context.fillStyle = "white";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  // What follows # is not part of the picture: it tells apart two that are the same
  return `${canvas.toDataURL("image/jpeg", 0.8)}#${crypto.randomUUID()}`;
}
