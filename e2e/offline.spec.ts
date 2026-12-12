import type { Page } from "@playwright/test";
import tokens from "@/styles/tokens.json";
import { expect, test } from "./support/test";

// Without a connection (task H3): a page that can't load shows Crispwit's offline page instead of the
// browser's error, styled and working, and Try again brings the page back once the connection returns.

const OFFLINE = "You're offline.";

/** "#0B5F63" as the browser reports a computed color. */
function rgb(hex: string): string {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return `rgb(${r}, ${g}, ${b})`;
}

/** Opens `path` and waits until the service worker controls the page and has the offline page ready. */
async function openWithServiceWorker(page: Page, path: string) {
  await page.goto(path);
  await page.waitForFunction(async () => {
    await navigator.serviceWorker.ready;
    return navigator.serviceWorker.controller !== null;
  });
}

test("offline, a page that can't load shows the offline page in the brand's style", async ({ page, context }) => {
  await openWithServiceWorker(page, "/today");
  await context.setOffline(true);
  await page.reload();

  await expect(page.getByRole("heading", { level: 1 })).toHaveText(OFFLINE);
  await expect(page).toHaveURL(/\/today$/);
  await expect(page.locator("body")).toHaveCSS("background-color", rgb(tokens.themes.light.bg));
  await expect(page.getByRole("button", { name: "Try again" })).toHaveCSS("background-color", rgb(tokens.themes.light.primary));
  const brandFontLoaded = () => [...document.fonts].some((face) => face.family === "Schibsted Grotesk" && face.status === "loaded");
  await expect.poll(() => page.evaluate(brandFontLoaded), { message: "the brand font loaded" }).toBe(true);
});

test("Try again opens the page once the connection is back", async ({ page, context }) => {
  await openWithServiceWorker(page, "/challenge");
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(OFFLINE);

  await context.setOffline(false);
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page).toHaveURL(/\/challenge$/);
  await expect(page.getByRole("button", { name: "Start challenge 1" })).toBeVisible();
});

test("online, pages come from the network as before", async ({ page }) => {
  await openWithServiceWorker(page, "/today");
  await page.goto("/terms");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Terms of Service");
});

test("the service worker is never cached on the way and may only load the site's own resources", async ({ request }) => {
  const response = await request.get("/sw.js");
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toMatch(/^(application|text)\/javascript/);
  expect(response.headers()["cache-control"]).toBe("no-cache");
  expect(response.headers()["content-security-policy"]).toBe("default-src 'self'");
});
