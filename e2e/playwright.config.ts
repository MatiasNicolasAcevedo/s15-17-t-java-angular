import { defineConfig, devices } from "@playwright/test";

const engines = { chromium: devices["Desktop Chrome"], firefox: devices["Desktop Firefox"], webkit: devices["Desktop Safari"] };

/** E2E_BROWSER=firefox, or webkit: the engine of Safari, not Safari. */
const browser = (process.env.E2E_BROWSER ?? "chromium") as keyof typeof engines;
if (!(browser in engines)) throw new Error(`E2E_BROWSER=${browser}: use ${Object.keys(engines).join(", ")}`);
const device = { ...engines[browser], deviceScaleFactor: 1 };
// Firefox cannot emulate a phone here, only its width
const phone = browser === "firefox" ? { hasTouch: true } : { isMobile: true, hasTouch: true };

export default defineConfig({
  testDir: "./tests",
  forbidOnly: !!process.env.CI,
  // A test that passes the second time hides a failure
  retries: 0,
  // Both sizes share the reservations of Vera
  workers: 1,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    // The one of scripts/e2e.sh. The tests ask for «./espacios», so that the site can be in a folder
    baseURL: process.env.E2E_BASE_URL ?? "http://localhost:4173",
    actionTimeout: 10_000,
    locale: "es-AR",
    timezoneId: "America/Argentina/Cordoba",
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
  projects: [
    { name: "desktop", use: { ...device, viewport: { width: 1280, height: 800 } } },
    { name: "phone", use: { ...device, ...phone, viewport: { width: 375, height: 812 } } },
  ],
});
