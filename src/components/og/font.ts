import { readFile } from "node:fs/promises";
import path from "node:path";

// The brand font (Schibsted Grotesk ExtraBold, SIL OFL, src/assets/fonts). Read once at module scope:
// a prerendered image then doesn't depend on the request, and a per-request one doesn't read the disk each time.
const extraBold = await readFile(path.join(process.cwd(), "src/assets/fonts/SchibstedGrotesk-ExtraBold.ttf"));

/** The fonts link-preview images draw with: ExtraBold only, as the wordmark and headings use it. */
export const OG_FONTS = [{ name: "Schibsted Grotesk", data: extraBold, weight: 800 as const, style: "normal" as const }];
