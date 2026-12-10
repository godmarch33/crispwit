import { onOwn, squareRow, type SharedResult } from "@/lib/shared-result";
import tokens from "@/styles/tokens.json";
import { OgSquares } from "./OgSquares";

// A shared result as its link preview shows it (task H2): the result card on the petrol band, in the sharer's words.
// Colors come from the light palette in tokens.json, like the site's own preview image.

/** The size social networks expect of a large link preview. */
export const SHARE_IMAGE_SIZE = { width: 1200, height: 630 };

const color = tokens.themes.light;
/** On the petrol band the logo uses the bright amber, as the Wordmark component does. */
const BAND_AMBER = tokens.themes.dark.win;

/** What the image shows, for og:image:alt and the page title. */
export function shareTitle(result: SharedResult): string {
  return `Crispwit No. ${result.number}: ${onOwn(result.squares)} of 3 on my own`;
}

/** The card: wordmark and number, the four squares, how many on my own and the site. */
export function ShareImage({ result }: { result: SharedResult }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%", height: "100%", padding: 72, background: color.band, color: color["on-band"] }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <div style={{ display: "flex", fontSize: 56, letterSpacing: -1 }}>
          <span>crisp</span>
          <span style={{ color: BAND_AMBER }}>wit</span>
        </div>
        <span style={{ fontSize: 44, color: color["on-band-muted"] }}>No. {result.number}</span>
      </div>
      <OgSquares squares={squareRow(result.squares)} size={228} />
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <span style={{ fontSize: 60, letterSpacing: -1.5 }}>{onOwn(result.squares)} of 3 on my own</span>
        <span style={{ fontSize: 36, color: color["on-band-muted"] }}>crispwit.com</span>
      </div>
    </div>
  );
}
