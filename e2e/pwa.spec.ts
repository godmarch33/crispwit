import type { APIRequestContext, Page } from "@playwright/test";
import tokens from "@/styles/tokens.json";
import { runAsIPhone, seedThreeFinishedDays } from "./support/home-screen";
import { expect, test } from "./support/test";

// Crispwit as an app on the phone (task H3): the web app manifest, the icons, the theme color and the hint
// that shows iPhone players how to add Crispwit to the Home Screen.

type ManifestIcon = { src: string; sizes: string; type: string; purpose?: string };

/** Width and height of a PNG, read from its header. */
function pngSize(png: Buffer): string {
  expect(png.subarray(1, 4).toString("latin1"), "a PNG file").toBe("PNG");
  return `${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`;
}

/** Fetches `src` and checks it is a PNG of `sizes`. */
async function expectPng(request: APIRequestContext, src: string, sizes: string) {
  const response = await request.get(src);
  expect(response.status(), src).toBe(200);
  expect(response.headers()["content-type"], src).toBe("image/png");
  expect(pngSize(await response.body()), src).toBe(sizes);
}

const linkHref = (page: Page, rel: string) => page.locator(`head link[rel="${rel}"]`).first().getAttribute("href");

test("every page links the manifest, which opens the app on today's challenge", async ({ page, request }) => {
  for (const path of ["/", "/today"]) {
    await page.goto(path);
    expect(await linkHref(page, "manifest"), path).toBe("/manifest.webmanifest");
  }
  const manifest = await (await request.get("/manifest.webmanifest")).json();
  expect(manifest).toMatchObject({
    name: "Crispwit",
    short_name: "Crispwit",
    start_url: "/today",
    scope: "/",
    display: "standalone",
    theme_color: tokens.themes.light.bg,
    background_color: tokens.themes.light.bg,
  });
});

test("the manifest's icons are PNGs of their stated size, with a maskable one for Android", async ({ request }) => {
  const { icons } = (await (await request.get("/manifest.webmanifest")).json()) as { icons: ManifestIcon[] };
  const kinds = icons.map((icon) => `${icon.sizes} ${icon.purpose ?? "any"}`);
  expect(kinds).toEqual(expect.arrayContaining(["192x192 any", "512x512 any", "512x512 maskable"]));
  for (const icon of icons) {
    expect(icon.type).toBe("image/png");
    await expectPng(request, icon.src, icon.sizes);
  }
});

test("the tab and the iPhone Home Screen get the brand icon and name", async ({ page, request }) => {
  await page.goto("/today");
  await expectPng(request, (await linkHref(page, "apple-touch-icon"))!, "180x180");
  const tabIcon = page.locator('head link[rel="icon"][type="image/png"]').first();
  await expectPng(request, (await tabIcon.getAttribute("href"))!, (await tabIcon.getAttribute("sizes"))!);
  await expect(page.locator('head meta[name="apple-mobile-web-app-title"]')).toHaveAttribute("content", "Crispwit");
});

test("the browser bar takes the page's background in both themes", async ({ page }) => {
  await page.goto("/today");
  await expect(page.locator('head meta[name="theme-color"][media="(prefers-color-scheme: light)"]')).toHaveAttribute("content", tokens.themes.light.bg);
  await expect(page.locator('head meta[name="theme-color"][media="(prefers-color-scheme: dark)"]')).toHaveAttribute("content", tokens.themes.dark.bg);
});

test.describe("the Home Screen hint on an iPhone", () => {
  const hint = (page: Page) => page.getByRole("region", { name: "Keep Crispwit one tap away" });

  test("shows on Today after three finished days, and Got it closes it for good", async ({ page }) => {
    await runAsIPhone(page, { fromHomeScreen: false });
    await seedThreeFinishedDays(page);
    await page.goto("/today");
    await expect(hint(page)).toContainText("Tap Share, then Add to Home Screen.");

    await hint(page).getByRole("button", { name: "Got it" }).click();
    await expect(hint(page)).toHaveCount(0);
    await page.reload();
    await expect(page.getByRole("link", { name: "Start" })).toBeVisible();
    await expect(hint(page)).toHaveCount(0);
  });

  test("isn't shown in Crispwit opened from the Home Screen", async ({ page }) => {
    await runAsIPhone(page, { fromHomeScreen: true });
    await seedThreeFinishedDays(page);
    await page.goto("/today");
    await expect(page.getByRole("link", { name: "Start" })).toBeVisible();
    await expect(hint(page)).toHaveCount(0);
  });
});
