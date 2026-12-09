import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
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
/** Two on your own, one with a hint, and the bonus star, as the landing page's hero shows them. */
const SQUARES = [color.win, color.hint, color.win, color.star];
const STAR = "M28 2 L34.2 19.5 L52.7 20 L38 31.2 L43.3 49 L28 38.5 L12.7 49 L18 31.2 L3.3 20 L21.8 19.5 Z";

// The brand font (Schibsted Grotesk ExtraBold, SIL OFL, src/assets/fonts). Read once at module scope,
// so the image can be prerendered: it doesn't depend on the request.
const font = await readFile(path.join(process.cwd(), "src/assets/fonts/SchibstedGrotesk-ExtraBold.ttf"));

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
        <div style={{ display: "flex", marginTop: "auto", gap: 20 }}>
          {SQUARES.map((fill, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 120, height: 120, borderRadius: 24, background: fill, marginLeft: i === 3 ? 12 : 0 }}>
              {i === 3 && (
                <svg width="56" height="56" viewBox="0 0 56 56">
                  <path d={STAR} fill={color["on-band"]} />
                </svg>
              )}
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Schibsted Grotesk", data: font, weight: 800, style: "normal" }] },
  );
}
