import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";
import { OG_FONTS } from "@/components/og/font";
import { SHARE_IMAGE_SIZE, ShareImage } from "@/components/og/ShareImage";
import { readSharedResult } from "@/lib/shared-result";

/** A link's image never changes: the number and the squares in its address are all it draws. */
const CACHE_FOR_A_DAY = "public, max-age=86400";

/** The link-preview image of a shared result, /s/<number>/og?g=<squares>; 404 for an address a share never makes. */
export async function GET(request: NextRequest, { params }: RouteContext<"/s/[n]/og">) {
  const result = readSharedResult({ number: (await params).n, code: request.nextUrl.searchParams.get("g") });
  if (!result) return new Response("Not found", { status: 404 });
  return new ImageResponse(<ShareImage result={result} />, {
    ...SHARE_IMAGE_SIZE,
    fonts: OG_FONTS,
    headers: { "Cache-Control": CACHE_FOR_A_DAY },
  });
}
