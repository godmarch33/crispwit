import { defineConfig, devices } from "@playwright/test";

// End-to-end and pixel tests of the built app. Details: docs/testing.md.
// Locally Playwright starts the standalone server (run `npm run build` first);
// CI sets BASE_URL to the packed artifact it already started.
const PORT = 3124;
const baseURL = process.env.BASE_URL ?? `http://127.0.0.1:${PORT}`;
const ci = !!process.env.CI;

export default defineConfig({
  testDir: "e2e",
  forbidOnly: ci,
  // A flaky protected test is a bug to fix, not to retry.
  retries: 0,
  reporter: [
    ["list"],
    ["html", { outputFolder: "reports/e2e", open: "never" }],
    ...(ci ? ([["github"], ["junit", { outputFile: "reports/e2e-junit.xml" }]] as const) : []),
  ],
  outputDir: "reports/e2e-results",
  use: {
    baseURL,
    // The phone the design is drawn for, in Chromium: one engine keeps pixel baselines stable.
    ...devices["iPhone 13"],
    browserName: "chromium",
    locale: "en-US",
    timezoneId: "America/New_York",
    trace: "retain-on-failure",
  },
  expect: {
    // Pixel tests: CSS-pixel screenshots, finished animations, no tolerance for changed pixels.
    toHaveScreenshot: { scale: "css", animations: "disabled", caret: "hide", maxDiffPixels: 0 },
  },
  // Baselines are drawn in the pinned Playwright container only (npm run visual), so there is no platform suffix.
  snapshotPathTemplate: "{testDir}/__screenshots__/{arg}{ext}",
  projects: [
    { name: "e2e", testIgnore: /visual\.spec\.ts/ },
    { name: "visual", testMatch: /visual\.spec\.ts/ },
  ],
  webServer: process.env.BASE_URL
    ? undefined
    : {
        command: "npm start",
        url: `${baseURL}/today`,
        reuseExistingServer: !ci,
        env: { PORT: String(PORT), HOSTNAME: "127.0.0.1" },
      },
});
