import { expect, test } from "./support/test";

// Pixel test of the legal pages' layout on the design's phone, in both themes: the contact page, the shortest
// of the four, shows all of it (header, title and date, the In short card, sections with lists and links, footer).
// The policies' long text is checked by src/content/legal/legal.test.ts instead, so the lawyer's edits don't redraw
// baselines. Run and update only in the pinned container: npm run visual.
for (const colorScheme of ["light", "dark"] as const) {
  test.describe(`${colorScheme} theme`, () => {
    test.use({ colorScheme });

    test("contact page", async ({ page }) => {
      await page.goto("/contact");
      await expect(page).toHaveScreenshot([colorScheme, "legal-contact.png"], { fullPage: true });
    });
  });
}
