import { copyFile, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { Plugin } from "vite";

const DATA = "virtual:demo-data";
const SOURCE = fileURLToPath(new URL("../backend/coworkProject/src/main/resources/demo/", import.meta.url));

/** The spaces and reviews that the API loads with its `demo` profile: a single copy for both. */
export const demoData = (): Plugin => ({
  name: "woodwork-demo-data",
  resolveId: (id) => (id === DATA ? `\0${DATA}` : undefined),
  async load(id) {
    if (id !== `\0${DATA}`) return;
    const read = (name: string) => readFile(path.join(SOURCE, name), "utf8");
    return `export const spaces = ${await read("workspaces.json")};\nexport const reviews = ${await read("reviews.json")};`;
  },
});

/** Screens that a static host answers with 200 when opened directly. The rest arrive through 404.html. */
const PAGES = ["404", "espacios", "login", "register", "terminos", "reservas", "perfil", "admin"];

/**
 * The online demo (`--mode demo`): the whole app on a static host, such as GitHub Pages, with the API in the browser.
 * `DEMO_BASE` is the folder of the site, with a slash at both ends: on Pages, the name of the repository that publishes it.
 */
export const demoSite = (base = process.env.DEMO_BASE ?? "/demo/"): Plugin => ({
  name: "woodwork-demo-site",
  config: () => ({
    base,
    define: {
      "import.meta.env.VITE_API_URL": JSON.stringify("/v1/api"),
      "import.meta.env.VITE_DEMO_ACCOUNTS": JSON.stringify("true"),
    },
    build: { outDir: "dist-demo" },
  }),
  transformIndexHtml: { order: "pre", handler: (html) => html.replace("/src/main.tsx", "/src/demo/main.tsx") },
  async writeBundle({ dir }) {
    await Promise.all(PAGES.map((page) => copyFile(path.join(dir!, "index.html"), path.join(dir!, `${page}.html`))));
  },
});
