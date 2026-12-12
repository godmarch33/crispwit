import type { MetadataRoute } from "next";
import { ANDROID_ICON_SIZES } from "@/components/og/AppIcon";
import { SITE_DESCRIPTION } from "@/lib/site";
import tokens from "@/styles/tokens.json";

const side = (n: number) => `${n}x${n}`;

/** The web app manifest at /manifest.webmanifest: Crispwit added to a phone opens on today's challenge, without browser bars. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Crispwit",
    short_name: "Crispwit",
    description: SITE_DESCRIPTION,
    start_url: "/today",
    scope: "/",
    display: "standalone",
    // The light page background, as the theme color of light mode (a manifest has one color for both themes).
    background_color: tokens.themes.light.bg,
    theme_color: tokens.themes.light.bg,
    icons: [
      ...ANDROID_ICON_SIZES.map((n) => ({ src: `/icon/${n}`, sizes: side(n), type: "image/png", purpose: "any" as const })),
      { src: "/icon-maskable", sizes: side(Math.max(...ANDROID_ICON_SIZES)), type: "image/png", purpose: "maskable" },
    ],
  };
}
