import { test as base, expect } from "@playwright/test";

/** 10:00 on Wednesday, December 9, 2026 in New York (the tests' time zone): puzzle No. 9. */
const NOW = new Date("2026-12-09T15:00:00Z");

/**
 * Playwright `test` for this app: the clock is fixed at NOW, and any console error
 * or uncaught exception on the page (CSP violations included) fails the test.
 */
export const test = base.extend({
  page: async ({ page }, provide) => {
    const errors: string[] = [];
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    page.on("pageerror", (e) => errors.push(e.message));
    await page.clock.setFixedTime(NOW);
    await provide(page);
    expect(errors, "console errors on the page").toEqual([]);
  },
});

export { expect };
