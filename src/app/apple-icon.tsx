import { ImageResponse } from "next/og";
import { AppIcon } from "@/components/og/AppIcon";

// The iPhone Home Screen icon: a full square, since iOS rounds the corners itself. Prerendered at build time.

/** The size iOS asks for. */
export const size = { width: 180, height: 180 };
/** The image format. */
export const contentType = "image/png";

/** Draws the icon. */
export default function AppleIcon() {
  return new ImageResponse(<AppIcon size={size.width} shape="iphone" />, size);
}
