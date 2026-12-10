import type { Page } from "@playwright/test";
import type { Progress } from "@/lib/progress";
import { shareImagePath, sharePath, type SharedResult } from "@/lib/shared-result";
import { DAYS } from "./support/content";
import { seedProgress } from "./support/player";
import { expect, test } from "./support/test";

// Sharing a result (task H2): how the result screen passes the link on, the page the link opens
// and the preview image chat apps show for it.
const TODAY = "2026-12-09"; // puzzle No. 9 at the tests' fixed clock (support/test.ts)
const day = DAYS[0];
/** Today's result in the tests below: one on your own, one with a hint, one missed, the bonus skipped. */
const shared: SharedResult = { number: 9, squares: { core: ["solved", "hinted", "missed"], bonus: "skipped" } };
const SITE = "https://crispwit.com";

/** Opens the result screen of a player who finished today as `shared` says. */
async function openResult(page: Page) {
  const [t1, t2, t3] = day.tasks;
  const outcomes = { [t1.id]: "solved", [t2.id]: "hinted", [t3.id]: "missed" } as const;
  const progress: Progress = {
    v: 1,
    start: TODAY,
    days: { [TODAY]: { dayId: day.id, outcomes, starSkipped: true, step: 6, doneAt: `${TODAY}T15:00:00.000Z` } },
  };
  await seedProgress(page, progress);
  await page.goto("/challenge");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("One on your own. Done for today.");
}

const meta = (page: Page, key: string) => page.locator(`meta[property="${key}"], meta[name="${key}"]`).first();

test("the copied result ends with a link to a page with the same squares", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await openResult(page);
  await page.getByRole("button", { name: "Copy your result" }).click();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toBe(`Crispwit #9 · 1 of 3 on my own\n🟧🟦⬛ ⬜\n${SITE}${sharePath(shared)}`);

  await page.goto(sharePath(shared));
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("No. 9: 1 of 3 on their own.");
});

test("on a phone the result opens the share sheet with the squares and the link apart", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "share", { value: async (data: ShareData) => void Reflect.set(window, "shared", data) });
  });
  await openResult(page);
  await page.getByRole("button", { name: "Share your result" }).click();
  expect(await page.evaluate(() => Reflect.get(window, "shared"))).toEqual({
    text: "Crispwit #9 · 1 of 3 on my own\n🟧🟦⬛ ⬜",
    url: `${SITE}${sharePath(shared)}`,
  });
});

test("a shared link opens the landing page with the shared result on top", async ({ page }) => {
  await page.goto(sharePath(shared));
  await expect(page.getByText("Shared with you", { exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("No. 9: 1 of 3 on their own.");
  for (const link of await page.getByRole("link", { name: "Get started" }).all()) await expect(link).toHaveAttribute("href", "/start");
  await page.getByRole("region", { name: "Free" }).getByRole("link", { name: "Try today's challenge" }).click();
  await expect(page).toHaveURL(/\/today$/);
});

test("a shared link previews as the result card and stays out of search", async ({ page, request }) => {
  await page.goto(sharePath(shared));
  await expect(meta(page, "og:title")).toHaveAttribute("content", "Crispwit No. 9: 1 of 3 on my own");
  await expect(meta(page, "twitter:card")).toHaveAttribute("content", "summary_large_image");
  await expect(meta(page, "og:image:width")).toHaveAttribute("content", "1200");
  await expect(meta(page, "og:image:height")).toHaveAttribute("content", "630");
  await expect(meta(page, "robots")).toHaveAttribute("content", /noindex/);

  const image = new URL((await meta(page, "og:image").getAttribute("content")) ?? "");
  expect(image.href).toBe(`${SITE}${shareImagePath(shared)}`);
  const response = await request.get(image.pathname + image.search);
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toBe("image/png");
});

test("chat apps find the preview image in the page head without running scripts", async ({ request }) => {
  for (const agent of ["facebookexternalhit/1.1", "Twitterbot/1.0", "Slackbot-LinkExpanding 1.0", "TelegramBot (like TwitterBot)"]) {
    const html = await (await request.get(sharePath(shared), { headers: { "User-Agent": agent } })).text();
    const head = html.slice(0, html.indexOf("</head>"));
    expect(head, agent).toContain(`<meta property="og:image" content="${SITE}${shareImagePath(shared)}"/>`);
  }
});

test("a link a share never makes still opens the landing page, with its own promise", async ({ page }) => {
  for (const path of ["/s/9", "/s/9?g=wwwz", "/s/9?g=xwww", "/s/09?g=wwww", "/s/0?g=wwww"]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 }), path).toHaveText("Five minutes. One sharp win.");
    await expect(meta(page, "robots"), path).toHaveAttribute("content", /noindex/);
  }
});

test("there is no preview image for a link a share never makes", async ({ request }) => {
  for (const path of ["/s/9/og", "/s/9/og?g=wwwz", "/s/9/og?g=xwww", "/s/0/og?g=wwww"]) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
});

test("other sites may show the preview images, while pages stay same-origin", async ({ request }) => {
  for (const path of [shareImagePath(shared), "/opengraph-image"]) {
    const headers = (await request.get(path)).headers();
    expect(headers["cross-origin-resource-policy"], path).toBe("cross-origin");
    expect(headers["x-content-type-options"], path).toBe("nosniff");
  }
  expect((await request.get(sharePath(shared))).headers()["cross-origin-resource-policy"]).toBe("same-origin");
});
