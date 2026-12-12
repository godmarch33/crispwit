import type { BonusSquare } from "@/lib/shared-result";
import tokens from "@/styles/tokens.json";
import { OgSquare } from "./OgSquares";

// The app icon (satori: inline styles, colors from the light palette in tokens.json): a finished day's squares,
// two by two, on the petrol band. The same day as the site's preview image: on your own, with a hint, on your own, the bonus star.

const color = tokens.themes.light;
const ROWS: { square: BonusSquare; bonus: boolean }[][] = [
  [
    { square: "solved", bonus: false },
    { square: "hinted", bonus: false },
  ],
  [
    { square: "solved", bonus: false },
    { square: "solved", bonus: true },
  ],
];

/** The tab icon's side in pixels. */
export const TAB_ICON_SIZE = 32;
/** The icon sizes Android asks a web app manifest for. */
export const ANDROID_ICON_SIZES = [192, 512];

/**
 * How the icon is cut. `rounded` draws its own corners, for browser tabs and Android's plain icons. The others fill
 * the square for systems that cut it themselves: `iphone` gets rounded corners from iOS, `maskable` may be cut by Android
 * to any shape down to a circle 80% across.
 */
export type AppIconShape = "rounded" | "iphone" | "maskable";

/** Share of the icon the squares span; a maskable icon keeps them inside that circle. */
const SPAN: Record<AppIconShape, number> = { rounded: 0.7, iphone: 0.62, maskable: 0.54 };
/** Corner radius of a rounded icon as a share of its side, close to the iPhone's. */
const CORNER = 0.22;

/** The app icon, `size` pixels square. */
export function AppIcon({ size, shape }: { size: number; shape: AppIconShape }) {
  // Two squares and a gap of a sixth of a square fill the span, as in a row of squares.
  const square = (size * SPAN[shape] * 6) / 13;
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: square / 6,
        width: "100%",
        height: "100%",
        background: color.band,
        borderRadius: shape === "rounded" ? size * CORNER : 0,
      }}
    >
      {ROWS.map((row, r) => (
        <div key={r} style={{ display: "flex", gap: square / 6 }}>
          {row.map((cell, c) => (
            <OgSquare key={c} square={cell.square} bonus={cell.bonus} size={square} />
          ))}
        </div>
      ))}
    </div>
  );
}
