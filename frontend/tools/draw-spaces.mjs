// Draws the demo workspaces as floor plans seen from above, and the table on the home page.
// Usage, from frontend/: node tools/draw-spaces.mjs
// Each plan has as many chairs as the capacity in demo/workspaces.json; the script fails if not.
import { readFileSync, writeFileSync } from "node:fs";

const OUT = new URL("../public/spaces/", import.meta.url);
const DATA = new URL("../../backend/coworkProject/src/main/resources/demo/workspaces.json", import.meta.url);
const W = 1200;
const H = 900;

const WOODS = {
  roble: ["#e0b177", "#c99256"],
  quebracho: ["#b5653f", "#96492a"],
  algarrobo: ["#b98350", "#99663a"],
  viruta: ["#edc88f", "#d6a865"],
  sauce: ["#dcc193", "#c0a06c"],
  nogal: ["#8a5b3c", "#6c4229"],
  cedro: ["#c97b4f", "#aa5f37"],
  pino: ["#f0d19a", "#dab26f"],
  jacaranda: ["#a06a4a", "#7f4e33"],
  lapacho: ["#9c6b3f", "#7c502b"],
};

/** The same numbers in every run, so that drawing again leaves no changes. */
function randomFrom(seed) {
  let n = seed;
  return () => ((n = (n * 16807) % 2147483647) - 1) / 2147483646;
}

const n = (value) => String(Math.round(value * 10) / 10);
const rect = (x, y, w, h, fill, r = 0, extra = "") =>
  `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}"${r ? ` rx="${r}"` : ""} fill="${fill}"${extra}/>`;
const circle = (x, y, r, fill, extra = "") => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}"${extra}/>`;
const path = (d, stroke, width, extra = "") =>
  `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round"${extra}/>`;
const SHADOW = ' opacity=".22"';
const INK = "#16281f";

export function plan(seed) {
  const random = randomFrom(seed);
  const pick = (list) => list[Math.floor(random() * list.length)];
  let out = "";
  let seats = 0;
  const add = (...shapes) => void (out += shapes.join(""));

  const draw = {
    get out() {
      return out;
    },
    get seats() {
      return seats;
    },
    add,

    /** Planks run along the longer side. */
    floor(x, y, w, h, color, line) {
      add(rect(x, y, w, h, color));
      let d = "";
      for (let row = y + 44, i = 0; row < y + h; row += 44, i++) {
        d += `M${n(x)} ${n(row)}H${n(x + w)}`;
        for (let joint = x + 90 + ((i * 137) % 260); joint < x + w; joint += 320) d += `M${n(joint)} ${n(row - 44)}V${n(row)}`;
      }
      add(`<path d="${d}" stroke="${line}" stroke-width="2.5" fill="none"/>`);
    },

    tiles(x, y, w, h, color, line, size = 60) {
      add(rect(x, y, w, h, color));
      let d = "";
      for (let c = x + size; c < x + w; c += size) d += `M${n(c)} ${n(y)}V${n(y + h)}`;
      for (let r = y + size; r < y + h; r += size) d += `M${n(x)} ${n(r)}H${n(x + w)}`;
      add(`<path d="${d}" stroke="${line}" stroke-width="2.5" fill="none"/>`);
    },

    grass(x, y, w, h) {
      add(rect(x, y, w, h, "#8fae5d"));
      let d = "";
      for (let i = 0; i < (w * h) / 2600; i++) {
        const gx = x + 14 + random() * (w - 28);
        const gy = y + 18 + random() * (h - 28);
        d += `M${n(gx)} ${n(gy)}l-4 -10M${n(gx)} ${n(gy)}l5 -9`;
      }
      add(path(d, "#6f8f43", 3));
    },

    water(x, y, w, h) {
      add(rect(x, y, w, h, "#7fb4b6"));
      let d = "";
      for (let row = y + 26; row < y + h - 10; row += 36)
        for (let c = x + 20 + ((row * 7) % 90); c < x + w - 70; c += 170) d += `M${n(c)} ${n(row)}q14 -9 28 0t28 0`;
      add(path(d, "#a9d0cf", 5));
    },

    /** `windows` are stretches of the wall that let light in. */
    wall(x1, y1, x2, y2, windows = [], color = INK) {
      const across = y1 === y2;
      add(`<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${color}" stroke-width="20" stroke-linecap="square"/>`);
      for (const [from, to] of windows) {
        const [a, b] = across ? [`${from} ${y1}`, `${to} ${y1}`] : [`${x1} ${from}`, `${x1} ${to}`];
        add(`<path d="M${a}L${b}" stroke="#fff" stroke-width="20"/><path d="M${a}L${b}" stroke="#a9d0cf" stroke-width="7"/>`);
      }
    },

    /** Slanted light that comes in through a window on the top wall. */
    light(x, y, w, reach) {
      add(`<path d="M${x} ${y}h${w}l${n(reach * 0.45)} ${reach}h${-w}z" fill="#fff" opacity=".2"/>`);
    },

    chair(x, y, side, { color = "#31543d", person = null } = {}) {
      seats++;
      const turn = { top: 0, right: 90, bottom: 180, left: 270 }[side];
      let shapes = `<g transform="translate(${n(x)} ${n(y)}) rotate(${turn})">`;
      shapes += rect(-24, -22, 48, 46, color, 12) + rect(-27, -28, 54, 13, color, 6.5) + rect(-27, -28, 54, 13, INK, 6.5, ' opacity=".28"');
      if (person) {
        const [clothes, hair, skin] = person;
        shapes += `<path d="M-30 4q0 -20 30 -20t30 20l-4 34q-2 8 -9 6t-6 -9l2 -17h-26l2 17q1 7 -6 9t-9 -6z" fill="${clothes}"/>`;
        shapes += circle(-17, 43, 6.5, skin) + circle(17, 43, 6.5, skin) + circle(0, -1, 16, hair) + `<path d="M-11 11q11 9 22 0q-3 8 -11 8t-11 -8z" fill="${skin}"/>`;
      }
      add(circle(x + 7, y + 9, 27, INK, SHADOW), shapes + "</g>");
    },

    /** `chairs` is how many on each side. */
    table(x, y, w, h, wood, chairs = {}, { round = 14, things = true, chairColor, people = [] } = {}) {
      const at = (count, start, length) => Array.from({ length: count }, (_, i) => start + (length * (i + 0.5)) / count);
      const spots = [
        ...at(chairs.top ?? 0, x, w).map((c) => [c, y - 20, "top"]),
        ...at(chairs.bottom ?? 0, x, w).map((c) => [c, y + h + 20, "bottom"]),
        ...at(chairs.left ?? 0, y, h).map((c) => [x - 20, c, "left"]),
        ...at(chairs.right ?? 0, y, h).map((c) => [x + w + 20, c, "right"]),
      ];
      const seat = ([cx, cy, side], i) => draw.chair(cx, cy, side, { color: people[i] ? undefined : chairColor, person: people[i] ?? null });
      spots.forEach((spot, i) => people[i] || seat(spot, i));
      const [light, dark] = wood;
      add(rect(x + 10, y + 14, w, h, INK, round, SHADOW), rect(x, y, w, h, dark, round), rect(x, y, w, h - 7, light, round));
      let grain = "";
      const along = w >= h;
      const [length, depth] = along ? [w, h] : [h, w];
      for (let line = 20; line < depth - 14; line += 21) {
        const from = 14 + random() * length * 0.25;
        const to = length - 14 - random() * length * 0.25;
        const bend = (random() - 0.5) * 12;
        grain += along
          ? `M${n(x + from)} ${n(y + line)}Q${n(x + (from + to) / 2)} ${n(y + line + bend)} ${n(x + to)} ${n(y + line)}`
          : `M${n(x + line)} ${n(y + from)}Q${n(x + line + bend)} ${n(y + (from + to) / 2)} ${n(x + line)} ${n(y + to)}`;
      }
      add(path(grain, dark, 3, ' opacity=".55"'));
      if (things)
        spots.forEach(([cx, cy, side], i) => {
          if (people.length ? !people[i] : random() > 0.55) return;
          const [dx, dy] = { top: [0, 52], bottom: [0, -52], left: [52, 0], right: [-52, 0] }[side];
          const [mx, my] = { top: [38, 40], bottom: [-38, -40], left: [40, -38], right: [-40, 38] }[side];
          const kind = random();
          if (kind < 0.55) draw.laptop(cx + dx, cy + dy, side);
          else if (kind < 0.8) draw.notebook(cx + dx, cy + dy, side);
          if (random() < 0.6) draw.mug(cx + mx, cy + my);
        });
      // People lean over the table
      spots.forEach((spot, i) => people[i] && seat(spot, i));
    },

    laptop(x, y, side) {
      const turn = { top: 0, right: 90, bottom: 180, left: 270 }[side];
      add(
        `<g transform="translate(${n(x)} ${n(y)}) rotate(${turn})">`,
        rect(-22, -13, 52, 40, INK, 5, SHADOW), rect(-27, -20, 54, 26, "#cfd6d3", 4), rect(-22, -9, 44, 11, "#8d9a95", 2),
        rect(-27, 6, 54, 14, "#4a5a53", 4), rect(-23, 8, 46, 5, "#a9d0cf", 2), "</g>",
      );
    },

    notebook(x, y, side) {
      const turn = { top: 8, right: 98, bottom: 172, left: 262 }[side];
      const cover = pick(["#f3c64b", "#e2725b", "#ffffff", "#7fb4b6"]);
      add(`<g transform="translate(${n(x)} ${n(y)}) rotate(${turn})">`, rect(-14, -17, 34, 42, INK, 3, SHADOW), rect(-18, -21, 34, 42, cover, 3), rect(-18, -21, 7, 42, INK, 2, ' opacity=".35"'), "</g>");
    },

    mug(x, y) {
      add(circle(x + 4, y + 5, 11, INK, SHADOW), circle(x, y, 11, "#fff"), circle(x, y, 7.5, "#6f4a2c"));
    },

    plant(x, y, r = 34, leaves = "#4f7f3c") {
      add(circle(x + 8, y + 10, r * 0.95, INK, SHADOW), circle(x, y, r * 0.55, "#c97b4f"));
      let shapes = "";
      for (let i = 0; i < 9; i++) shapes += `<path d="M0 0Q${n(r * 0.34)} ${n(-r * 0.55)} 0 ${n(-r)}Q${n(-r * 0.34)} ${n(-r * 0.55)} 0 0z" transform="rotate(${i * 40 + 12})"/>`;
      add(`<g transform="translate(${x} ${y})" fill="${leaves}">${shapes}</g>`, circle(x, y, r * 0.2, "#8db600"));
    },

    tree(x, y, r, dark, light) {
      const blobs = (scale, fill, dx = 0, dy = 0) => {
        let shapes = circle(x + dx, y + dy, r * scale * 0.72, fill);
        for (let i = 0; i < 9; i++) {
          const a = (i * Math.PI * 2) / 9 + scale;
          shapes += circle(x + dx + Math.cos(a) * r * scale * 0.66, y + dy + Math.sin(a) * r * scale * 0.66, r * scale * 0.36, fill);
        }
        return shapes;
      };
      add(`<g opacity=".22">${blobs(1, INK, 16, 20)}</g>`, blobs(1, dark), blobs(0.68, light, -r * 0.12, -r * 0.14));
    },

    rug(x, y, w, h, color, line) {
      add(rect(x, y, w, h, color, 10), rect(x + 14, y + 14, w - 28, h - 28, "none", 6, ` stroke="${line}" stroke-width="5"`));
    },

    sofa(x, y, w, color) {
      add(rect(x + 8, y + 11, w, 84, INK, 18, SHADOW), rect(x, y, w, 84, color, 18), rect(x + 16, y + 26, w - 32, 50, "#fff", 12, ' opacity=".2"'));
      add(`<path d="M${n(x + w / 2)} ${y + 28}v46" stroke="${INK}" stroke-width="3" opacity=".3"/>`);
    },

    shelf(x, y, w, h, wood) {
      add(rect(x + 7, y + 9, w, h, INK, 4, SHADOW), rect(x, y, w, h, wood[1], 4));
      const along = w >= h;
      const length = along ? w : h;
      for (let at = 8; at < length - 14; ) {
        const thick = 9 + random() * 11;
        const color = pick(["#31543d", "#e2725b", "#f3c64b", "#f4efe6", "#7fb4b6", "#8a5b3c"]);
        const inset = 6 + random() * 6;
        add(along ? rect(x + at, y + inset, thick, h - inset - 6, color, 1.5) : rect(x + inset, y + at, w - inset - 6, thick, color, 1.5));
        at += thick + 2;
      }
    },

    /** A booth for calls: it is not one of the seats that can be booked. */
    booth(x, y, size = 120) {
      add(rect(x + 8, y + 10, size, size, INK, 10, SHADOW), rect(x, y, size, size, "#31543d", 10), rect(x + 12, y + 12, size - 24, size - 24, "#dfe8d8", 6));
      add(rect(x + 22, y + 20, size - 44, 24, "#c99256", 4), circle(x + size / 2, y + size * 0.62, 17, "#8db600"), rect(x + size * 0.25, y + size - 12, size * 0.5, 12, "#a9d0cf"));
    },

    counter(x, y, w, h, wood) {
      add(rect(x + 8, y + 11, w, h, INK, 8, SHADOW), rect(x, y, w, h, "#f4efe6", 8), rect(x, y, w, 16, wood[1], 8));
      add(rect(x + 18, y + 26, 58, 40, "#8d9a95", 6), circle(x + 36, y + 46, 9, INK), circle(x + 58, y + 46, 9, INK));
      for (let cx = x + 104; cx < Math.min(x + w - 20, x + 220); cx += 30) draw.mug(cx, y + 46);
    },
  };
  return draw;
}

const FLOORS = { honey: ["#f3dfbd", "#e6cb9f"], pale: ["#f1ebdf", "#e0d6c3"], grey: ["#dfe2da", "#cbd0c5"], warm: ["#ecd2b0", "#dcbc92"] };

/** One drawing per workspace. `detail` is the corner that the second picture enlarges. */
const LAYOUTS = {
  "casa-roble": {
    detail: [150, 120],
    draw(p, wood) {
      p.floor(0, 0, 820, H, ...FLOORS.honey);
      p.grass(820, 0, 380, H);
      p.light(120, 10, 200, 420); p.light(480, 10, 200, 420);
      p.table(150, 190, 520, 130, wood, { top: 4, bottom: 4 });
      p.rug(110, 560, 420, 250, "#c9d8bd", "#8fae5d");
      p.table(200, 620, 240, 120, wood, { top: 2, bottom: 2 });
      p.counter(570, 790, 210, 80, wood);
      p.plant(740, 130, 44); p.plant(70, 830, 40);
      p.wall(0, 10, 820, 10, [[120, 320], [480, 680]]); p.wall(10, 0, 10, H); p.wall(0, 890, 820, 890);
      p.wall(820, 0, 820, H, [[330, 560]]);
      p.tree(1010, 300, 150, "#4f7f3c", "#6f9a48");
      for (const [x, y] of [[960, 240], [1060, 280], [1000, 370], [930, 330], [1080, 370]]) p.add(circle(x, y, 13, "#f3d84b"));
      p.sofa(900, 640, 220, "#e2725b"); p.plant(1140, 820, 38);
    },
  },
  "taller-quebracho": {
    detail: [100, 90],
    draw(p, wood) {
      p.tiles(0, 0, W, H, ...FLOORS.grey, 100);
      for (const x of [110, 460, 810]) p.light(x, 10, 230, 360);
      p.table(110, 170, 440, 150, wood, { top: 3, bottom: 3 }, { round: 6 });
      p.table(650, 170, 440, 150, wood, { top: 3, bottom: 3 }, { round: 6 });
      p.table(110, 560, 440, 150, wood, { top: 2, bottom: 2 }, { round: 6 });
      p.shelf(1110, 480, 60, 330, wood);
      p.counter(690, 780, 300, 84, wood);
      p.add(rect(700, 500, 190, 150, "#6c7a74", 8), rect(716, 516, 158, 118, "#dfe2da", 4), rect(730, 540, 130, 8, INK), rect(730, 570, 90, 8, INK), rect(730, 600, 110, 8, INK));
      p.plant(610, 830, 40); p.plant(1000, 560, 46);
      p.wall(0, 10, W, 10, [[110, 340], [460, 690], [810, 1040]]); p.wall(10, 0, 10, H); p.wall(1190, 0, 1190, H); p.wall(0, 890, W, 890, [[600, 660]]);
    },
  },
  algarrobo: {
    detail: [180, 130],
    draw(p, wood) {
      p.floor(0, 0, W, H, ...FLOORS.pale);
      p.light(200, 10, 300, 480); p.light(720, 10, 300, 480);
      p.rug(130, 130, 940, 430, "#dbe5d0", "#a9bf8f");
      p.table(200, 230, 360, 130, wood, { top: 2, bottom: 2 }); p.table(660, 230, 340, 130, wood, { top: 2, bottom: 2 });
      p.shelf(30, 610, 60, 250, wood); p.shelf(200, 800, 420, 60, wood);
      p.counter(840, 770, 300, 90, wood);
      p.plant(1120, 130, 48); p.plant(1120, 640, 40); p.plant(710, 820, 42); p.plant(80, 110, 40);
      p.sofa(420, 640, 230, "#7fb4b6");
      p.wall(0, 10, W, 10, [[200, 500], [720, 1020]]); p.wall(10, 0, 10, H); p.wall(1190, 0, 1190, H, [[250, 480]]); p.wall(0, 890, W, 890);
    },
  },
  "la-viruta": {
    detail: [70, 60],
    draw(p, wood) {
      p.floor(0, 0, W, H, ...FLOORS.honey);
      p.light(80, 10, 220, 380); p.light(420, 10, 220, 380);
      p.table(80, 160, 560, 130, wood, { top: 4, bottom: 4 }); p.table(80, 470, 560, 130, wood, { top: 4, bottom: 4 });
      p.tiles(780, 0, 420, 420, "#dfe8d8", "#cbd8c0", 70);
      p.table(870, 150, 230, 130, wood, { top: 2, bottom: 2, left: 1, right: 1 });
      p.table(100, 750, 180, 90, wood, { left: 1, right: 1 });
      p.wall(780, 0, 780, 420, [[120, 300]]); p.wall(780, 420, W, 420, [[860, 1060]]);
      p.booth(1040, 490); p.booth(1040, 620); p.booth(1040, 750);
      p.counter(420, 780, 330, 84, wood); p.plant(730, 660, 46); p.plant(870, 520, 40); p.sofa(790, 740, 190, "#f3c64b");
      p.wall(0, 10, W, 10, [[80, 300], [420, 640], [880, 1100]]); p.wall(10, 0, 10, H); p.wall(1190, 0, 1190, H); p.wall(0, 890, W, 890);
    },
  },
  sauce: {
    detail: [130, 330],
    draw(p, wood) {
      p.water(0, 0, W, 190); p.grass(0, 190, W, 70);
      p.floor(0, 260, W, 640, ...FLOORS.warm);
      p.light(110, 270, 280, 400); p.light(560, 270, 280, 400);
      p.table(140, 440, 560, 140, wood, { top: 3, bottom: 3 }); p.table(850, 440, 220, 130, wood, { top: 2, bottom: 2 });
      p.counter(640, 780, 320, 84, wood); p.sofa(150, 740, 240, "#4f7f3c"); p.plant(470, 800, 44); p.plant(1120, 800, 46); p.plant(1130, 340, 36);
      p.wall(0, 260, W, 260, [[60, 500], [560, 1000]]); p.wall(10, 260, 10, H); p.wall(1190, 260, 1190, H); p.wall(0, 890, W, 890);
      p.tree(130, 170, 105, "#6f8f43", "#9dbb62"); p.tree(1080, 150, 120, "#6f8f43", "#9dbb62"); p.tree(640, 205, 55, "#5f8239", "#8fae5d");
    },
  },
  "estacion-nogal": {
    detail: [130, 270],
    draw(p, wood) {
      p.tiles(0, 0, W, 170, "#b9b4a6", "#a8a292", 80);
      p.add(rect(0, 50, W, 12, "#5a5f5b"), rect(0, 112, W, 12, "#5a5f5b"));
      for (let x = 20; x < W; x += 62) p.add(rect(x, 34, 22, 106, "#6f4a2c", 3));
      p.add(rect(0, 50, W, 9, "#8d9a95"), rect(0, 112, W, 9, "#8d9a95"));
      p.floor(0, 180, W, 720, ...FLOORS.pale);
      p.light(120, 190, 260, 380); p.light(480, 190, 200, 380);
      p.table(130, 340, 540, 140, wood, { top: 4, bottom: 4 });
      p.tiles(790, 180, 410, 350, "#dfe8d8", "#cbd8c0", 70);
      p.table(880, 300, 220, 120, wood, { top: 2, bottom: 2, left: 1, right: 1 });
      p.wall(790, 180, 790, 530, [[260, 400]]); p.wall(790, 530, W, 530, [[850, 1060]]);
      p.booth(1040, 600); p.booth(1040, 740); p.shelf(130, 800, 360, 60, wood); p.sofa(170, 620, 250, "#e2725b"); p.plant(560, 660, 48); p.counter(610, 790, 300, 84, wood);
      p.wall(0, 180, W, 180, [[120, 380], [480, 680], [860, 1100]]); p.wall(10, 180, 10, H); p.wall(1190, 180, 1190, H); p.wall(0, 890, W, 890);
    },
  },
  "altillo-cedro": {
    detail: [190, 260],
    draw(p, wood) {
      p.tiles(0, 0, W, H, "#c96f4a", "#ab5735", 50);
      p.floor(90, 150, 1020, 600, ...FLOORS.warm);
      p.light(230, 160, 170, 420); p.light(560, 160, 170, 420); p.light(880, 160, 60, 380);
      for (const x of [180, 510, 840]) {
        p.table(x, 180, 210, 100, wood, { bottom: 1 });
        p.table(x, 620, 210, 100, wood, { top: 1 });
      }
      p.rug(420, 395, 360, 115, "#f3c64b", "#d9a92f"); p.plant(1050, 450, 50); p.plant(150, 450, 42);
      p.wall(90, 150, 1110, 150, [[230, 400], [560, 730], [880, 1010]]); p.wall(90, 150, 90, 750); p.wall(1110, 150, 1110, 750); p.wall(90, 750, 1110, 750, [[540, 700]]);
    },
  },
  "puerto-pino": {
    detail: [90, 110],
    draw(p, wood) {
      p.floor(0, 0, W, 620, ...FLOORS.grey); p.floor(0, 620, W, 140, "#c99256", "#ab7840"); p.water(0, 760, W, 140);
      for (const x of [80, 480, 860]) p.light(x, 10, 240, 360);
      p.table(100, 150, 440, 130, wood, { top: 3, bottom: 3 }); p.table(660, 150, 440, 130, wood, { top: 3, bottom: 3 });
      p.table(100, 430, 330, 120, wood, { top: 2, bottom: 2 });
      p.table(170, 645, 120, 90, wood, { left: 1, right: 1 }, { round: 45, chairColor: "#e2725b" }); p.table(560, 645, 120, 90, wood, { left: 1, right: 1 }, { round: 45, chairColor: "#e2725b" });
      p.counter(540, 500, 300, 80, wood); p.sofa(920, 440, 210, "#31543d"); p.plant(490, 540, 36); p.plant(600, 400, 40); p.plant(880, 690, 44); p.plant(1120, 690, 40);
      p.wall(0, 10, W, 10, [[80, 320], [480, 720], [860, 1100]]); p.wall(10, 0, 10, 620); p.wall(1190, 0, 1190, 620); p.wall(0, 620, W, 620, [[80, 520], [700, 1100]]);
    },
  },
  "patio-jacaranda": {
    detail: [60, 90],
    draw(p, wood) {
      p.floor(0, 0, W, H, ...FLOORS.warm);
      p.tiles(420, 230, 780, 420, "#e9e2d3", "#d3c8b3", 65);
      p.light(90, 10, 180, 360); p.light(560, 10, 200, 200); p.light(900, 10, 160, 200);
      p.table(100, 160, 200, 320, wood, { left: 3, right: 3 });
      p.table(500, 75, 300, 90, wood, { top: 0, bottom: 3 }); p.table(890, 75, 200, 90, wood, { bottom: 2 });
      p.table(480, 735, 260, 95, wood, { top: 3 }); p.table(100, 660, 190, 120, wood, { top: 2, bottom: 2 });
      p.booth(1040, 740); p.booth(890, 740); p.plant(370, 830, 40);
      for (let i = 0; i < 46; i++) p.add(circle(560 + ((i * 197) % 560), 255 + ((i * 131) % 370), 5, "#a78bd0"));
      p.sofa(470, 540, 200, "#f3c64b"); p.plant(1140, 600, 40);
      p.wall(420, 230, W, 230, [[520, 760], [900, 1080]]); p.wall(420, 230, 420, 650, [[310, 520]]); p.wall(420, 650, W, 650, [[540, 780], [900, 1080]]);
      p.wall(0, 10, W, 10, [[90, 270], [560, 760], [900, 1060]]); p.wall(10, 0, 10, H); p.wall(1190, 0, 1190, H); p.wall(0, 890, W, 890);
      p.tree(880, 430, 175, "#7a5fb0", "#a78bd0");
    },
  },
  "biblioteca-lapacho": {
    detail: [230, 120],
    draw(p, wood) {
      p.floor(0, 0, W, H, ...FLOORS.honey);
      p.shelf(30, 30, 1140, 56, wood); p.shelf(30, 130, 56, 640, wood); p.shelf(1114, 130, 56, 640, wood);
      p.rug(190, 160, 820, 560, "#b9543f", "#e8b088");
      for (const [x, y] of [[270, 260], [270, 520]]) {
        p.table(x, y, 660, 110, wood, y === 260 ? { top: 3, bottom: 2 } : { top: 2, bottom: 3 }, { things: false });
        for (const lamp of [x + 170, x + 490]) p.add(circle(lamp, y + 54, 46, "#fff3c4", ' opacity=".45"'), rect(lamp - 30, y + 42, 60, 24, "#3f7d4f", 12), rect(lamp - 22, y + 46, 44, 7, "#fff", 3, ' opacity=".4"'));
        p.notebook(x + 90, y + 34, "top"); p.notebook(x + 330, y + 32, "top"); p.laptop(x + 580, y + 32, "top"); p.notebook(x + 250, y + 78, "bottom");
      }
      p.shelf(190, 800, 330, 56, wood); p.shelf(680, 800, 330, 56, wood); p.plant(600, 826, 34);
      p.wall(0, 10, W, 10); p.wall(10, 0, 10, H); p.wall(1190, 0, 1190, H); p.wall(0, 890, W, 890, [[540, 660]]);
    },
  },
};

const svg = (viewBox, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">${body}</svg>\n`;

const spaces = JSON.parse(readFileSync(DATA, "utf8"));
spaces.forEach((space, i) => {
  const slug = space.images[0].match(/spaces\/(.+)-1\.svg/)[1];
  const { draw, detail } = LAYOUTS[slug];
  const p = plan(1000 + i * 77);
  draw(p, WOODS[slug.split("-").at(-1)]);
  if (p.seats !== space.capacity) throw new Error(`${slug}: ${p.seats} chairs drawn, capacity is ${space.capacity}`);
  writeFileSync(new URL(`${slug}-1.svg`, OUT), svg(`0 0 ${W} ${H}`, p.out));
  writeFileSync(new URL(`${slug}-2.svg`, OUT), svg(`${detail.join(" ")} 520 390`, p.out));
});

/** The long table on the home page: people at work, and the free seats in the brand green. */
const table = plan(4242);
const SKINS = ["#f0c4a0", "#d99e73", "#a86c44", "#7a4a2c"];
const HAIRS = ["#2c1d14", "#5b3a22", "#a8672f", "#d8b26a", "#3a3a3a", "#8c8c86"];
const CLOTHES = ["#e2725b", "#f3c64b", "#f4efe6", "#7fb4b6", "#c97b4f", "#dfe8d8", "#b9543f"];
const FREE = new Set([2, 5, 8, 9, 14, 16, 20, 23, 27, 28, 32, 34]);
const people = Array.from({ length: 36 }, (_, i) =>
  FREE.has(i) ? null : [CLOTHES[(i * 3) % 7], HAIRS[(i * 5) % 6], SKINS[(i * 7) % 4]],
);
table.table(-60, 95, 2520, 190, WOODS.roble, { top: 18, bottom: 18 }, { chairColor: "#8db600", people });
writeFileSync(new URL("../src/assets/long-table.svg", import.meta.url), svg("0 0 2400 380", table.out));
