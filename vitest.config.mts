import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// Dates are local-calendar keys, so tests run in a US time zone with daylight saving time.
// Set before the workers start so they inherit it.
process.env.TZ = "America/New_York";

export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  test: {
    include: ["src/**/*.test.ts", "scripts/**/*.test.ts"],
  },
});
