import type { BonusSquare } from "@/lib/shared-result";
import tokens from "@/styles/tokens.json";

// A day's four squares for link-preview images (satori: inline styles, colors from the light palette in tokens.json),
// drawn on the petrol band as the Tiles component draws them there.

const color = tokens.themes.light;
/** Core squares by outcome; an empty square is the band's soft fill (on-band at 15%, as `bg-on-band/15`). */
const FILL: Record<BonusSquare, string> = { solved: color.win, hinted: color.hint, missed: color.missed, skipped: `${color["on-band"]}26` };
const STAR = "M28 2 L34.2 19.5 L52.7 20 L38 31.2 L43.3 49 L28 38.5 L12.7 49 L18 31.2 L3.3 20 L21.8 19.5 Z";

/** One square, `size` pixels: the bonus is magenta when solved on your own and always carries the star (the font has no "★"). */
export function OgSquare({ square, bonus, size }: { square: BonusSquare; bonus: boolean; size: number }) {
  const fill = bonus && square === "solved" ? color.star : FILL[square];
  const star = Math.round(size * 0.47);
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: size, height: size, borderRadius: size / 5, background: fill }}>
      {bonus && (
        <svg width={star} height={star} viewBox="0 0 56 56">
          <path d={STAR} fill={square === "skipped" ? color["on-band-muted"] : color["on-band"]} />
        </svg>
      )}
    </div>
  );
}

/** The three challenges and the bonus in a row, `size` pixels each. */
export function OgSquares({ squares, size }: { squares: BonusSquare[]; size: number }) {
  return (
    <div style={{ display: "flex", gap: size / 6 }}>
      {/* The bonus sits a little apart from the three challenges. */}
      {squares.map((square, i) => (
        <div key={i} style={{ display: "flex", marginLeft: i === 3 ? size / 10 : 0 }}>
          <OgSquare square={square} bonus={i === 3} size={size} />
        </div>
      ))}
    </div>
  );
}
