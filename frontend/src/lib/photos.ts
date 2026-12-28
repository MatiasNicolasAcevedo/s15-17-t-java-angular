export const MAX_MB = 5;

/** What the API would refuse, known before sending it. */
export function photoProblem(photo: File) {
  if (!photo.size) return "Ese archivo está vacío. Elegí otra foto.";
  if (photo.size > MAX_MB * 1024 * 1024) return `La foto no puede pesar más de ${MAX_MB} MB.`;
  return null;
}
