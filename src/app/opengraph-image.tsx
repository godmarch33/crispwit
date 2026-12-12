import { ImageResponse } from "next/og";
import { OG_FONTS } from "@/components/og/font";
import { OgSquares } from "@/components/og/OgSquares";
import tokens from "@/styles/tokens.json";

// The picture a shared crispwit.com link shows: the petrol band, the wordmark, the promise and a day's squares.
// Prerendered at build time. Colors come from the light palette in tokens.json, like the Today band.

/** Alt text of the image, for og:image:alt. */
export const alt = "Crispwit: Five minutes. One sharp win. Four squares of a finished day.";
/** The size social networks expect of a large link preview. */
export const size = { width: 1200, height: 630 };
/** The image format. */
export const contentType = "image/png";

const color = tokens.themes.light;
/** On the petrol band the logo uses the bright amber, as the Wordmark component does. */
const BAND_AMBER = tokens.themes.dark.win;

/** Draws the image. */
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div style={{ display: "flex", flexDirection: "column", width: "100%", height: "100%", padding: 72, background: color.band, color: color["on-band"] }}>
        <div style={{ display: "flex", fontSize: 52, letterSpacing: -1 }}>
          <span>crisp</span>
          <span style={{ color: BAND_AMBER }}>wit</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", marginTop: 48, fontSize: 100, lineHeight: 1.02, letterSpacing: -3 }}>
          <span>Five minutes.</span>
          <span>One sharp win.</span>
        </div>
        {/* Two on your own, one with a hint, and the bonus star, as the landing page's hero shows them. */}
        <div style={{ display: "flex", marginTop: "auto" }}>
          <OgSquares squares={["solved", "hinted", "solved", "solved"]} size={120} />
        </div>
      </div>
    ),
    { ...size, fonts: OG_FONTS },
  );
}
