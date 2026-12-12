import type { NextConfig } from "next";

// Browser protections on every response (OWASP A02 Security Misconfiguration); docs/security.md explains each.
// Inline scripts and styles stay allowed: prerendered shells (cacheComponents) carry Next's inline bootstrap
// scripts, and nonces would force every page to render per request. React needs eval only in development.
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
];

/** Link-preview images are shown by other sites (chat apps, social networks), so they allow cross-origin loads. */
const previewImageHeaders = [{ key: "Cross-Origin-Resource-Policy", value: "cross-origin" }];

/**
 * The service worker (public/sw.js): checked with the server on every update so a fix reaches phones at once,
 * and limited to the site's own resources, which is all it fetches.
 */
const serviceWorkerHeaders = [
  { key: "Cache-Control", value: "no-cache" },
  { key: "Content-Security-Policy", value: "default-src 'self'" },
];

const nextConfig: NextConfig = {
  // Self-contained server in .next/standalone: CI packs it as the build artifact (node server.js).
  output: "standalone",
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  // Hosts besides localhost that may load the dev server's resources, comma-separated: the computer's
  // Wi-Fi address for a phone (docs/environments.md). Only `next dev` reads it.
  allowedDevOrigins: process.env.ALLOWED_DEV_ORIGINS?.split(",").filter(Boolean),
  async headers() {
    // A later rule overrides an earlier one for the same header.
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/opengraph-image", headers: previewImageHeaders },
      { source: "/s/:n/og", headers: previewImageHeaders },
      { source: "/sw.js", headers: serviceWorkerHeaders },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
