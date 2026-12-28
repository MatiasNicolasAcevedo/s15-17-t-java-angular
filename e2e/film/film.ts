/**
 * Uso, desde e2e/, con la app levantada por `./scripts/e2e.sh --keep` y ffmpeg instalado:
 *   node film/film.ts <tour|trailer> <horizontal|vertical> [carpeta de salida]
 * Deja el video, sus subtítulos (.srt) y la duración de cada escena (.json).
 * Si existe film/voces/<escena>.mp3, la escena dura lo que esa voz y el video la incluye.
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, renameSync, writeFileSync } from "node:fs";
import * as films from "./films.ts";
import { Film, SHAPES } from "./stage.ts";

const [name, shape, out = "film/salida"] = process.argv.slice(2);
if (!(name in films) || !(shape in SHAPES)) {
  console.error("Uso: node film/film.ts <tour|trailer> <horizontal|vertical> [carpeta de salida]");
  process.exit(1);
}
const VOICES = "film/voces";
mkdirSync(out, { recursive: true });
const base = `${out}/woodwork-${name}-${shape}`;

const film = new Film(SHAPES[shape], process.env.E2E_BASE_URL ?? "http://localhost:4173", `${base}.mp4`, VOICES);
await film.open("/");
await films[name as keyof typeof films](film);
await film.close();

const clock = (seconds: number) => new Date(Math.round(seconds * 1000)).toISOString().slice(11, 23).replace(".", ",");
writeFileSync(
  `${base}.srt`,
  film.subtitles.map(({ text, from, to }, i) => `${i + 1}\n${clock(from)} --> ${clock(to)}\n${text}\n`).join("\n"),
);
writeFileSync(`${base}.json`, `${JSON.stringify(film.scenes, null, 2)}\n`);

const spoken = film.scenes.filter(({ id }) => existsSync(`${VOICES}/${id}.mp3`));
if (spoken.length > 0) {
  const delays = spoken.map(({ from }, i) => `[${i + 1}:a]adelay=${Math.round((from + 0.35) * 1000)}:all=1[v${i}]`);
  const { status } = spawnSync(
    "ffmpeg",
    ["-y", "-loglevel", "error", "-i", `${base}.mp4`, ...spoken.flatMap(({ id }) => ["-i", `${VOICES}/${id}.mp3`]),
      "-filter_complex", `${delays.join(";")};${spoken.map((_, i) => `[v${i}]`).join("")}amix=inputs=${spoken.length}:normalize=0,apad[a]`,
      "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-shortest", "-movflags", "+faststart", `${base}-voz.mp4`],
    { stdio: "inherit" },
  );
  if (status !== 0) process.exit(1);
  renameSync(`${base}-voz.mp4`, `${base}.mp4`);
}
console.log(`${base}.mp4: ${film.seconds.toFixed(1)} s, ${spoken.length} de ${film.scenes.filter(({ narration }) => narration).length} escenas con voz`);
