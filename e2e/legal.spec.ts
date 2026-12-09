import { expect, test } from "./support/test";

// The legal pages Paddle's website review asks for, as a visitor reaches them from the landing page.
const PAGES = [
  { link: "Terms", path: "/terms", title: "Terms of Service" },
  { link: "Privacy", path: "/privacy", title: "Privacy Policy" },
  { link: "Refund policy", path: "/refunds", title: "Refund Policy" },
  { link: "Contact", path: "/contact", title: "Contact" },
];

for (const { link, path, title } of PAGES) {
  test(`the footer's ${link} link opens the ${title} page`, async ({ page }) => {
    await page.goto("/");
    await page.getByRole("navigation", { name: "Legal" }).getByRole("link", { name: link, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`${path}$`));
    await expect(page.getByRole("heading", { level: 1, name: title, exact: true })).toBeVisible();
    await expect(page).toHaveTitle(`${title} · Crispwit`);
  });
}

test("every legal page is public, with no sign-in", async ({ request }) => {
  for (const { path } of PAGES) {
    const response = await request.get(path, { maxRedirects: 0 });
    expect(response.status(), path).toBe(200);
  }
});

test("the terms' link to the refund policy and the FAQ's 'write to us' lead to their pages", async ({ page }) => {
  await page.goto("/terms");
  await page.getByRole("region", { name: "Refunds", exact: true }).getByRole("link", { name: "Refund Policy" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Refund Policy", exact: true })).toBeVisible();

  await page.goto("/");
  // The question's summary also holds the "+" sign, so it is matched from the start.
  await page.getByText(/^Can I get my money back\?/).click();
  await page.getByRole("link", { name: "write to us", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Contact", exact: true })).toBeVisible();
});

test("the checkout can link straight to the automatic renewal terms", async ({ page }) => {
  await page.goto("/terms#auto-renewal");
  await expect(page.getByRole("heading", { level: 2, name: "Plus: prices and automatic renewal", exact: true })).toBeInViewport();
});

test("a legal page leads back home", async ({ page }) => {
  await page.goto("/privacy");
  await page.getByRole("banner").getByRole("link", { name: "Crispwit" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Five minutes. One sharp win.", exact: true })).toBeVisible();
});
