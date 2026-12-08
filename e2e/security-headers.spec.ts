import { expect, test } from "./support/test";

// OWASP A02 Security Misconfiguration: every response carries the browser protections in docs/security.md.
const PAGES = ["/", "/today", "/challenge", "/design"];

for (const path of PAGES) {
  test(`${path} is served with the security headers`, async ({ request }) => {
    const response = await request.get(path);
    const headers = response.headers();

    const csp = headers["content-security-policy"] ?? "";
    for (const directive of ["default-src 'self'", "object-src 'none'", "base-uri 'self'", "form-action 'self'", "frame-ancestors 'none'"]) {
      expect(csp, "Content-Security-Policy").toContain(directive);
    }
    expect(headers["x-frame-options"]).toBe("DENY");
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
    expect(headers["permissions-policy"]).toContain("camera=()");
    expect(headers["cross-origin-opener-policy"]).toBe("same-origin");
    expect(headers["cross-origin-resource-policy"]).toBe("same-origin");
    expect(headers["strict-transport-security"]).toMatch(/^max-age=\d{8,}; includeSubDomains$/);
    expect(headers["x-powered-by"], "the server does not name its framework").toBeUndefined();
  });
}

test("static files are served with nosniff", async ({ request, page }) => {
  await page.goto("/today");
  const script = await page.locator("script[src*='/_next/static/']").first().getAttribute("src");
  const response = await request.get(script!);
  expect(response.headers()["x-content-type-options"]).toBe("nosniff");
});
