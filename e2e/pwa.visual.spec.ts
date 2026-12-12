import { runAsIPhone, seedThreeFinishedDays } from "./support/home-screen";
import { expect, test } from "./support/test";

// Pixel tests of Crispwit as an app on the phone (task H3): the Home Screen hint on Today, the offline page
// and the app icons. Run and update them only in the pinned container: npm run visual.

for (const colorScheme of ["light", "dark"] as const) {
  test.describe(`${colorScheme} theme`, () => {
    test.use({ colorScheme });
    const shot = (name: string) => [colorScheme, `${name}.png`];

    test("today with the Home Screen hint", async ({ page }) => {
      await runAsIPhone(page, { fromHomeScreen: false });
      await seedThreeFinishedDays(page);
      await page.goto("/today");
      await expect(page.getByRole("region", { name: "Keep Crispwit one tap away" })).toBeVisible();
      await expect(page).toHaveScreenshot(shot("today-home-screen-hint"), { fullPage: true });
    });

    test("offline page", async ({ page }) => {
      await page.goto("/offline");
      await expect(page.getByRole("heading", { level: 1 })).toHaveText("You're offline.");
      await expect(page).toHaveScreenshot(shot("offline"));
    });
  });
}

// The icons always use the light palette, so each has one baseline: the plain one, the iPhone's and Android's maskable one.
for (const [path, name] of [
  ["/icon/512", "512.png"],
  ["/apple-icon", "apple.png"],
  ["/icon-maskable", "maskable.png"],
]) {
  test(`app icon ${path}`, async ({ request }) => {
    const response = await request.get(path);
    expect(await response.body()).toMatchSnapshot(["icon", name], { maxDiffPixels: 0 });
  });
}
