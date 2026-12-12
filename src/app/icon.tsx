import { ImageResponse } from "next/og";
import { ANDROID_ICON_SIZES, AppIcon, TAB_ICON_SIZE } from "@/components/og/AppIcon";

// The rounded app icon at /icon/<side>: the browser tab's size and the sizes the manifest lists. Prerendered at build time.

/** One icon per size; Next.js links each from every page. */
export function generateImageMetadata() {
  return [TAB_ICON_SIZE, ...ANDROID_ICON_SIZES].map((side) => ({
    id: String(side),
    size: { width: side, height: side },
    contentType: "image/png",
  }));
}

/** Draws the icon of the size in its address. */
export default async function Icon({ id }: { id: Promise<string> }) {
  const side = Number(await id);
  return new ImageResponse(<AppIcon size={side} shape="rounded" />, { width: side, height: side });
}
