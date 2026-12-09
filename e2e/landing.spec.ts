import { readFileSync } from "node:fs";
import path from "node:path";
import type { ChoiceTask } from "@/lib/types";
import { expect, test } from "./support/test";

// The landing page: the live sample task, where its links lead, and what a shared link shows.
// The answer comes from content/landing.json, as the app reads it.
const { task }: { task: ChoiceTask } = JSON.parse(readFileSync(path.join(__dirname, "..", "content", "landing.json"), "utf8"));
const wrong = task.choices.findIndex((_, i) => i !== task.answer);

test("a visitor solves the sample task on their own and is invited to get started", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Five minutes. One sharp win.");
  await page.getByRole("radio", { name: task.choices[task.answer], exact: true }).click();
  await page.getByRole("button", { name: "Check" }).click();

  const result = page.getByRole("status");
  await expect(result.getByRole("heading", { name: "You solved it on your own." })).toBeVisible();
  await expect(result.getByText(task.explanation)).toBeVisible();
  await expect(result.getByRole("link", { name: "Get started" })).toBeFocused();
});

test("a visitor who misses the sample sees the answer marked", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("radio", { name: task.choices[wrong], exact: true }).click();
  await page.getByRole("button", { name: "Check" }).click();
  await expect(page.getByText("Not that one. Last try.")).toBeVisible();
  await page.getByRole("button", { name: "Show answer" }).click();

  await expect(page.getByRole("heading", { name: "Here's how it works." })).toBeVisible();
  await expect(page.getByRole("radio", { name: task.choices[task.answer] })).toContainText("Answer");
});

test("Get started leads to the quiz, and the free plan to today's challenge", async ({ page }) => {
  await page.goto("/");
  for (const link of await page.getByRole("link", { name: "Get started" }).all()) await expect(link).toHaveAttribute("href", "/start");
  await page.getByRole("region", { name: "Free" }).getByRole("link", { name: "Try today's challenge" }).click();
  await expect(page).toHaveURL(/\/today$/);
});

test("the footer links the legal pages", async ({ page }) => {
  await page.goto("/");
  const legal = page.getByRole("navigation", { name: "Legal" });
  for (const name of ["Terms", "Privacy", "Refund policy", "Contact"]) await expect(legal.getByRole("link", { name })).toBeVisible();
});

test("a shared link shows the brand image, a title and a description", async ({ page, request }) => {
  await page.goto("/");
  const meta = (key: string) => page.locator(`meta[property="${key}"], meta[name="${key}"]`).first();
  await expect(meta("og:title")).toHaveAttribute("content", /Crispwit/);
  await expect(meta("og:description")).toHaveAttribute("content", /three challenges and a bonus/);
  await expect(meta("twitter:card")).toHaveAttribute("content", "summary_large_image");
  await expect(meta("og:image:width")).toHaveAttribute("content", "1200");
  await expect(meta("og:image:height")).toHaveAttribute("content", "630");

  const image = new URL((await meta("og:image").getAttribute("content")) ?? "");
  const response = await request.get(image.pathname + image.search);
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toBe("image/png");
});
