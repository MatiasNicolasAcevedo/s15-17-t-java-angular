import { spawn, spawnSync, type ChildProcess } from "node:child_process";
import { once } from "node:events";
import { existsSync, readFileSync } from "node:fs";
import { chromium, type Browser, type Frame, type Locator, type Page } from "@playwright/test";

/**
 * Films the real app frame by frame: the app runs inside an iframe, and around it there is a page with the window,
 * the pointer and the subtitles. Each frame is a screenshot, so the video is smooth on any computer.
 */
export interface Shape {
  size: [width: number, height: number];
  /** Size of the browser that the app sees, and how much it is enlarged. */
  app: [width: number, height: number];
  scale: number;
  isPhone: boolean;
}

export const SHAPES: Record<string, Shape> = {
  horizontal: { size: [1920, 1080], app: [1280, 720], scale: 1.2, isPhone: false },
  vertical: { size: [1080, 1920], app: [390, 700], scale: 2.15, isPhone: true },
};

const FPS = 30;
const LETTERS_PER_SECOND = 15;
const LEAD = 0.35;
const REST = 0.6;
const FONTS = "../frontend/node_modules/@fontsource-variable/";
const ASSETS: Record<string, [file: string, type: string]> = {
  "display.woff2": [`${FONTS}red-hat-display/files/red-hat-display-latin-wght-normal.woff2`, "font/woff2"],
  "text.woff2": [`${FONTS}red-hat-text/files/red-hat-text-latin-wght-normal.woff2`, "font/woff2"],
  "table.svg": ["../frontend/src/assets/long-table.svg", "image/svg+xml"],
  "logo.svg": ["../frontend/src/assets/logo.svg", "image/svg+xml"],
};

interface Subtitle {
  text: string;
  from: number;
  to: number;
}
export interface SceneTimes {
  id: string;
  narration: string;
  from: number;
  to: number;
  voice: number;
}

const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const frames = (seconds: number) => Math.max(1, Math.round(seconds * FPS));

/** Sentences, and long ones split at a comma, so that a subtitle is never more than two lines. */
export function split(narration: string, longest: number) {
  const parts: string[] = [];
  for (const sentence of narration.match(/[^.?!]+[.?!]+/g) ?? [narration]) {
    let part = "";
    for (const piece of sentence.trim().match(/[^,:]+[,:]?/g)!) {
      if (part && (part + piece).length > longest) {
        parts.push(part.trim());
        part = "";
      }
      part += piece;
    }
    parts.push(part.trim());
  }
  return parts;
}

export class Film {
  readonly scenes: SceneTimes[] = [];
  readonly subtitles: Subtitle[] = [];
  app!: Frame;
  private browser!: Browser;
  private page!: Page;
  private video!: ChildProcess;
  private written = 0;
  private image?: Buffer;
  private painted = "";
  private look = { x: 0, y: 0, press: 0, pointer: 0, zoom: 1, cx: 0, cy: 0, card: "", cardIn: 1, foot: "" };

  readonly shape: Shape;
  private readonly url: string;
  private readonly file: string;
  private readonly voices: string;

  constructor(shape: Shape, url: string, file: string, voices: string) {
    this.shape = shape;
    this.url = url;
    this.file = file;
    this.voices = voices;
    this.look.x = shape.app[0] * 0.6;
    this.look.y = shape.app[1] * 0.6;
  }

  get seconds() {
    return this.written / FPS;
  }

  async open(path: string) {
    const [width, height] = this.shape.size;
    this.browser = await chromium.launch({ args: ["--lang=es-AR"], env: { ...process.env, LANGUAGE: "es_AR" } as Record<string, string> });
    this.page = await this.browser.newPage({
      viewport: { width, height },
      locale: "es-AR",
      reducedMotion: "reduce",
      hasTouch: this.shape.isPhone,
    });
    await this.page.route("**/__film/*", (route) => {
      const name = new URL(route.request().url()).pathname.split("/").pop()!;
      if (!ASSETS[name]) return route.fulfill({ contentType: "text/html; charset=utf-8", body: this.html(path) });
      return route.fulfill({ contentType: ASSETS[name][1], body: readFileSync(ASSETS[name][0]) });
    });
    await this.page.goto(`${this.url}/__film/stage`);
    this.app = this.page.frame("app")!;
    await this.page.evaluate(() => document.fonts.ready);
    this.video = spawn(
      "ffmpeg",
      ["-y", "-loglevel", "error", "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", String(FPS), "-i", "-",
        "-c:v", "libx264", "-crf", "19", "-preset", "medium", "-pix_fmt", "yuv420p", "-movflags", "+faststart", this.file],
      { stdio: ["pipe", "inherit", "inherit"] },
    );
  }

  async close() {
    this.video.stdin!.end();
    const [code] = await once(this.video, "close");
    await this.browser.close();
    if (code !== 0) throw new Error(`ffmpeg: ${code}`);
  }

  /** What happens on screen, while the narration is heard. It lasts as long as the longer of the two. */
  async scene(id: string, narration: string, act: () => Promise<void> = async () => {}) {
    const from = this.seconds;
    const voice = this.voiceSeconds(id) ?? narration.length / LETTERS_PER_SECOND;
    const parts = narration ? split(narration, this.shape.isPhone ? 66 : 84) : [];
    const letters = parts.reduce((sum, part) => sum + part.length, 0);
    let at = from + LEAD;
    for (const text of parts) {
      const to = text === parts.at(-1) ? Infinity : at + (text.length / letters) * voice;
      this.subtitles.push({ text, from: at, to });
      at += (text.length / letters) * voice;
    }
    await act();
    const end = from + (narration ? LEAD + voice + REST : 0);
    if (this.seconds < end) await this.hold(end - this.seconds);
    // The last one stays until the scene ends
    if (parts.length > 0) this.subtitles.at(-1)!.to = this.seconds;
    this.scenes.push({ id, narration, from, to: this.seconds, voice });
  }

  /** Nothing moves except the subtitles. */
  async hold(seconds: number) {
    for (let i = frames(seconds); i > 0; i--) await this.frame();
  }

  /** The app changed by itself: wait for it to finish, and take a new picture. */
  async settle(...visible: Locator[]) {
    for (const one of visible) await one.first().waitFor();
    await this.app.locator('[class*="animate-pulse"]').first().waitFor({ state: "detached" });
    await this.app.evaluate(() =>
      Promise.race([
        Promise.all([...document.images].filter((image) => !image.complete).map((image) => image.decode().catch(() => {}))),
        new Promise((done) => setTimeout(done, 1500)),
      ]),
    );
    await this.page.waitForTimeout(150);
    this.painted = "";
  }

  async point(target: Locator, seconds = 0.7) {
    await this.show(target);
    const box = await this.boxInApp(target);
    const { x, y } = this.look;
    const to = { x: box.x + Math.min(box.width / 2, 140), y: box.y + box.height / 2 };
    await this.animate(seconds, (t) => {
      this.look.pointer = Math.min(1, this.look.pointer + 0.15);
      this.look.x = x + (to.x - x) * t;
      this.look.y = y + (to.y - y) * t;
    });
  }

  async press(target: Locator, ...then: Locator[]) {
    await this.point(target);
    await this.animate(0.15, (t) => (this.look.press = t));
    await target.click();
    await this.settle(...then);
    await this.animate(0.2, (t) => (this.look.press = 1 - t));
  }

  /** A native list opens outside of the page and would not be seen: only the choice is. */
  async pick(target: Locator, option: string) {
    await this.point(target);
    await target.selectOption(option);
    await this.settle();
    await this.hold(0.3);
  }

  async type(target: Locator, text: string) {
    await this.point(target);
    await target.click();
    for (const letter of text) {
      await target.pressSequentially(letter);
      this.painted = "";
      await this.hold(0.07);
    }
    await this.settle();
  }

  async fill(target: Locator, text: string) {
    await this.point(target);
    await target.fill(text);
    await target.blur();
    await this.settle();
    await this.hold(0.3);
  }

  /** Scrolls until the target is at that part of the height of the screen. */
  async scrollTo(target: Locator, part = 0.2, seconds = 0.9) {
    const { from, to } = await target.evaluate((element, part) => {
      const top = element.getBoundingClientRect().top + scrollY - innerHeight * part;
      return { from: scrollY, to: Math.max(0, Math.min(top, document.documentElement.scrollHeight - innerHeight)) };
    }, part);
    if (Math.abs(to - from) < 2) return;
    await this.animate(seconds, async (t) => {
      // A finger does not stay on the screen
      if (this.shape.isPhone) this.look.pointer = Math.max(0, this.look.pointer - 0.15);
      await this.app.evaluate((top) => scrollTo({ top, behavior: "instant" }), from + (to - from) * t);
      this.painted = "";
    });
    await this.settle();
  }

  /** Brings the target closer; without one, goes back to the whole window. */
  async zoom(target: Locator | null, to = 1.5, seconds = 0.9) {
    const { zoom, cx, cy } = this.look;
    const box = target && (await this.boxInApp(target));
    const next = box ? { zoom: to, cx: box.x + box.width / 2, cy: box.y + box.height / 2 } : { zoom: 1, cx, cy };
    const start = zoom === 1 ? { cx: next.cx, cy: next.cy } : { cx, cy };
    await this.animate(seconds, (t) => {
      this.look.zoom = zoom + (next.zoom - zoom) * t;
      this.look.cx = start.cx + (next.cx - start.cx) * t;
      this.look.cy = start.cy + (next.cy - start.cy) * t;
    });
  }

  /** Out of the film: goes to a page without showing how. */
  async cut(path: string, ...visible: Locator[]) {
    await this.app.goto(this.url + path);
    await this.settle(...visible);
    this.look.pointer = 0;
    this.look.zoom = 1;
  }

  /** A card with big letters over the app; empty, it goes away. */
  async card(title: string, foot = "") {
    if (title) {
      Object.assign(this.look, { card: title, foot });
      await this.animate(0.35, (t) => (this.look.cardIn = t));
    } else {
      await this.animate(0.35, (t) => (this.look.cardIn = 1 - t));
      this.look.card = "";
    }
  }

  /** The film begins on a card, without fading in. */
  startOnCard(title: string, foot = "") {
    Object.assign(this.look, { card: title, foot, cardIn: 1 });
  }

  private async show(target: Locator) {
    const { top, bottom, height } = await target.evaluate((element) => ({ ...element.getBoundingClientRect().toJSON(), height: innerHeight }));
    if (top < 90 || bottom > height - 20) await this.scrollTo(target, 0.45, 0.7);
  }

  private async boxInApp(target: Locator) {
    return target.evaluate((element) => {
      const { x, y, width, height } = element.getBoundingClientRect();
      return { x, y, width, height };
    });
  }

  private async animate(seconds: number, step: (t: number) => unknown) {
    const total = frames(seconds);
    for (let i = 1; i <= total; i++) {
      await step(ease(i / total));
      await this.frame();
    }
  }

  private async frame() {
    const now = this.seconds;
    const subtitle = this.subtitles.find(({ from, to }) => now >= from && now < to)?.text ?? "";
    const look = JSON.stringify({ ...this.look, subtitle });
    if (look !== this.painted || !this.image) {
      await this.page.evaluate((look) => (window as unknown as { paint(look: unknown): void }).paint(look), { ...this.look, subtitle });
      this.image = await this.page.screenshot({ type: "jpeg", quality: 92 });
      this.painted = look;
    }
    if (!this.video.stdin!.write(this.image)) await once(this.video.stdin!, "drain");
    this.written++;
  }

  private voiceSeconds(id: string) {
    const file = `${this.voices}/${id}.mp3`;
    if (!existsSync(file)) return null;
    const { stdout } = spawnSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file]);
    return Number(stdout);
  }

  private html(path: string) {
    const { size, app, scale, isPhone } = this.shape;
    const [width, height] = [app[0] * scale, app[1] * scale];
    const top = isPhone ? size[1] - height - 80 : 48;
    return `<!doctype html><html lang="es"><meta charset="utf-8"><style>
      @font-face { font-family: Display; src: url(display.woff2); font-weight: 300 900 }
      @font-face { font-family: Text; src: url(text.woff2); font-weight: 300 700 }
      * { box-sizing: border-box; margin: 0 }
      body { width: ${size[0]}px; height: ${size[1]}px; overflow: hidden; background: #f3dfbd; color: #16281f; font-family: Text }
      #window { position: absolute; left: ${(size[0] - width) / 2}px; top: ${top}px; width: ${width}px; height: ${height}px;
        overflow: hidden; border-radius: ${isPhone ? 44 : 18}px; background: white; box-shadow: 0 0 0 ${isPhone ? 10 : 2}px #16281f, 0 24px 60px #7c502b55 }
      #camera { width: ${app[0]}px; height: ${app[1]}px; transform-origin: 0 0; position: relative }
      iframe { width: 100%; height: 100%; border: 0; display: block }
      #pointer { position: absolute; left: 0; top: 0 } #pointer, #card { pointer-events: none }
      #pointer svg { width: 26px; position: absolute; left: -4px; top: -3px; filter: drop-shadow(0 2px 3px #0006) }
      #finger { position: absolute; width: 40px; height: 40px; margin: -20px; border-radius: 50%; background: #16281f44; border: 2px solid #16281faa }
      #ring { position: absolute; width: 56px; height: 56px; margin: -28px; border-radius: 50%; border: 4px solid #16281f }
      #subtitle { position: absolute; left: ${isPhone ? 70 : 160}px; right: ${isPhone ? 70 : 160}px; ${isPhone ? `top: 40px; height: ${top - 60}px` : `top: ${top + height}px; bottom: 0`};
        display: grid; place-items: center; text-align: center; text-wrap: balance; font-weight: 600; line-height: 1.25; font-size: ${isPhone ? 52 : 44}px }
      #card { position: absolute; inset: 0; background: #1f3a2d; color: white; padding: ${isPhone ? "360px 80px 0" : "110px 160px 0"} }
      #card .mark { width: ${isPhone ? 104 : 88}px; height: ${isPhone ? 88 : 74}px } #card .word { width: ${isPhone ? 400 : 338}px; height: ${isPhone ? 47 : 40}px }
      #card div { display: flex; align-items: center; gap: 28px }
      #card h1 { font: 800 ${isPhone ? 122 : 116}px/1.05 Display; letter-spacing: -.02em; margin-top: ${isPhone ? 90 : 60}px; text-wrap: balance; white-space: pre-line }
      #card p { margin-top: 36px; font-size: ${isPhone ? 46 : 42}px; line-height: 1.35; color: #c3d1c4; text-wrap: balance; white-space: pre-line }
      #card img { position: absolute; left: 0; bottom: 0; width: 100%; height: ${isPhone ? 470 : 330}px; object-fit: cover }
    </style>
    <div id="window"><div id="camera"><iframe name="app" src="${this.url}${path}"></iframe>
      <div id="pointer">${isPhone ? '<span id="finger"></span>' : '<svg viewBox="0 0 24 32"><path d="M2 2v23l6-5 4 9 4-2-4-9h8z" fill="#16281f" stroke="white" stroke-width="2"/></svg>'}<span id="ring"></span></div>
    </div></div>
    <p id="subtitle"></p>
    <section id="card"><div><svg class="mark"><use href="logo.svg#mark"/></svg><svg class="word"><use href="logo.svg#word"/></svg></div><h1></h1><p></p><img src="table.svg" alt=""></section>
    <script>
      const at = (id) => document.getElementById(id);
      window.paint = (look) => {
        const scale = ${scale} * look.zoom;
        const move = (center, app, seen) => Math.min(0, Math.max(seen - app * scale, seen / 2 - center * scale));
        at("camera").style.transform = "translate(" + move(look.cx, ${app[0]}, ${width}) + "px," + move(look.cy, ${app[1]}, ${height}) + "px) scale(" + scale + ")";
        at("pointer").style.transform = "translate(" + look.x + "px," + look.y + "px)";
        at("pointer").style.opacity = look.pointer;
        at("ring").style.opacity = look.press ? 0.7 * look.press : 0;
        at("ring").style.transform = "scale(" + (0.4 + 0.6 * look.press) + ")";
        at("subtitle").textContent = look.subtitle;
        at("subtitle").style.visibility = look.card && look.cardIn === 1 ? "hidden" : "visible";
        at("card").style.opacity = look.card ? look.cardIn : 0;
        at("card").querySelector("h1").textContent = look.card;
        at("card").querySelector("p").textContent = look.foot;
      };
    </script></html>`;
  }
}
