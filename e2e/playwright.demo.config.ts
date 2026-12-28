import { defineConfig } from "@playwright/test";
import base from "./playwright.config";

/** The online demo: the same journeys, against `npm run build:demo` served like GitHub Pages and without an API. */
export default defineConfig({
  ...base,
  testDir: ".",
  testMatch: ["tests/*.spec.ts", "demo/*.spec.ts"],
  use: { ...base.use, baseURL: process.env.E2E_BASE_URL ?? `http://localhost:4174${process.env.DEMO_BASE ?? "/demo/"}` },
  webServer: process.env.E2E_BASE_URL ? undefined : { command: "node pages-server.mjs 4174", port: 4174 },
});
