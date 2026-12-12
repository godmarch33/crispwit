import { describe, expect, it } from "vitest";
import { makeDay } from "@/test/fixtures";
import type { Outcome } from "@/lib/types";
import { shareMessage, shareText } from "./share";

const day = makeDay("d");
const [t1, t2, t3] = day.tasks.map((t) => t.id);
const star = day.star.id;

describe("shareText", () => {
  it("shows a perfect day with a link to it", () => {
    const o: Record<string, Outcome> = { [t1]: "solved", [t2]: "solved", [t3]: "solved", [star]: "solved" };
    expect(shareText(day, o, 8)).toBe("Crispwit #8 · 3 of 3 on my own\n🟧🟧🟧 ⭐\nhttps://crispwit.com/s/8?g=wwww");
  });

  it("shows each core result in order and a skipped bonus as empty", () => {
    const o: Record<string, Outcome> = { [t1]: "solved", [t2]: "hinted", [t3]: "missed" };
    expect(shareText(day, o, 12)).toBe("Crispwit #12 · 1 of 3 on my own\n🟧🟦⬛ ⬜\nhttps://crispwit.com/s/12?g=whmx");
  });

  it("shows a bonus that needed help or was missed like a core task", () => {
    const core: Record<string, Outcome> = { [t1]: "solved", [t2]: "solved", [t3]: "solved" };
    expect(shareText(day, { ...core, [star]: "hinted" }, 1).split("\n")[1]).toBe("🟧🟧🟧 🟦");
    expect(shareText(day, { ...core, [star]: "missed" }, 1).split("\n")[1]).toBe("🟧🟧🟧 ⬛");
  });

  it("treats a missing core result as missed", () => {
    expect(shareText(day, { [t1]: "solved" }, 3)).toBe("Crispwit #3 · 1 of 3 on my own\n🟧⬛⬛ ⬜\nhttps://crispwit.com/s/3?g=wmmx");
  });

  it("never includes the questions or answers", () => {
    const text = shareText(day, { [t1]: "solved" }, 3);
    for (const t of day.tasks) expect(text).not.toContain(t.prompt);
    expect(text).not.toContain(day.title);
  });
});

describe("shareMessage", () => {
  it("gives a share sheet the squares and the link apart, so the app can preview the link", () => {
    const o: Record<string, Outcome> = { [t1]: "solved", [t2]: "hinted", [t3]: "missed" };
    expect(shareMessage(day, o, 12)).toEqual({
      text: "Crispwit #12 · 1 of 3 on my own\n🟧🟦⬛ ⬜",
      url: "https://crispwit.com/s/12?g=whmx",
    });
  });

  it("carries what the copied text carries", () => {
    const o: Record<string, Outcome> = { [t1]: "hinted", [star]: "solved" };
    const { text, url } = shareMessage(day, o, 5);
    expect(`${text}\n${url}`).toBe(shareText(day, o, 5));
  });
});
