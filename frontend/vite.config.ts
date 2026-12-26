import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  test: {
    environment: "jsdom",
    setupFiles: "./src/test/setup.ts",
    // Fixed here so that a local .env does not change the tests
    env: { VITE_API_URL: "http://api.test/v1/api", VITE_DEMO_ACCOUNTS: "" },
    restoreMocks: true,
    coverage: {
      include: ["src/**/*.{ts,tsx}"],
      exclude: ["src/test/**", "src/main.tsx", "src/**/*.d.ts"],
      reporter: ["text-summary", "json-summary"],
      // Trinquete: se sube cuando la cobertura crece, nunca se baja
      thresholds: { lines: 95 },
    },
  },
});
