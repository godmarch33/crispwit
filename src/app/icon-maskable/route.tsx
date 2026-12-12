import { ImageResponse } from "next/og";
import { ANDROID_ICON_SIZES, AppIcon } from "@/components/og/AppIcon";

/** The largest Android size: the maskable icon is drawn once and scaled down by the system. */
const SIDE = Math.max(...ANDROID_ICON_SIZES);

/** Android's maskable icon at /icon-maskable: a full square the system may cut to its own shape. Prerendered at build time. */
export function GET() {
  return new ImageResponse(<AppIcon size={SIDE} shape="maskable" />, { width: SIDE, height: SIDE });
}
