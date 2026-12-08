import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// Dates are local-calendar keys, so tests run in a US time zone with daylight saving time.
// Set before the workers start so they inherit it.
process.env.TZ = "America/New_York";

const ci = process.env.CI === "true";

export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  test: {
    // Unit tests run in Node; component tests (*.test.tsx) render React into jsdom.
    projects: [
      { extends: true, test: { name: "unit", include: ["src/**/*.test.ts", "scripts/**/*.test.ts"], environment: "node" } },
      {
        extends: true,
        test: { name: "component", include: ["src/**/*.test.tsx"], environment: "jsdom", setupFiles: ["src/test/setup-dom.ts"] },
      },
    ],
    // In CI: annotations on the PR diff and a JUnit report for the run's artifacts.
    reporters: ci ? ["default", "github-actions", "junit"] : ["default"],
    outputFile: { junit: "reports/junit.xml" },
    coverage: {
      provider: "v8",
      // Report on all code so gaps stay visible; thresholds guard the logic layers and the components, which must be tested.
      include: ["src/**/*.{ts,tsx}", "scripts/lib/**/*.mjs"],
      exclude: ["**/*.test.{ts,tsx}", "src/test/**"],
      reportsDirectory: "reports/coverage",
      reporter: ["text", "html", "lcov", ["text-summary", { file: "summary.txt" }]],
      thresholds: {
        "src/lib/**": { statements: 85, branches: 85, functions: 80, lines: 85 },
        "src/components/**": { statements: 90, branches: 90, functions: 90, lines: 90 },
        "scripts/lib/**": { statements: 95, branches: 90, functions: 95, lines: 95 },
      },
    },
  },
});
