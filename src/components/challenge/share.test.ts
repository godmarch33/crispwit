import { describe, expect, it } from "vitest";
import { makeDay } from "@/test/fixtures";
import type { Outcome } from "@/lib/types";
import { shareText } from "./share";

const day = makeDay("d");
const [t1, t2, t3] = day.tasks.map((t) => t.id);
const star = day.star.id;

describe("shareText", () => {
  it("shows a perfect day", () => {
    const o: Record<string, Outcome> = { [t1]: "solved", [t2]: "solved", [t3]: "solved", [star]: "solved" };
    expect(shareText(day, o, 8)).toBe("Crispwit #8 · 3/3 on my own\n🟧🟧🟧 ⭐\ncrispwit.com");
  });

  it("shows each core result in order and a skipped bonus as empty", () => {
    const o: Record<string, Outcome> = { [t1]: "solved", [t2]: "hinted", [t3]: "missed" };
    expect(shareText(day, o, 12)).toBe("Crispwit #12 · 1/3 on my own\n🟧🟦⬛ ⬜\ncrispwit.com");
  });

  it("shows a bonus that needed help or was missed like a core task", () => {
    const core: Record<string, Outcome> = { [t1]: "solved", [t2]: "solved", [t3]: "solved" };
    expect(shareText(day, { ...core, [star]: "hinted" }, 1).split("\n")[1]).toBe("🟧🟧🟧 🟦");
    expect(shareText(day, { ...core, [star]: "missed" }, 1).split("\n")[1]).toBe("🟧🟧🟧 ⬛");
  });

  it("treats a missing core result as missed", () => {
    expect(shareText(day, { [t1]: "solved" }, 3)).toBe("Crispwit #3 · 1/3 on my own\n🟧⬛⬛ ⬜\ncrispwit.com");
  });

  it("never includes the questions or answers", () => {
    const text = shareText(day, { [t1]: "solved" }, 3);
    for (const t of day.tasks) if (t.kind !== "spot") expect(text).not.toContain(t.prompt);
    expect(text).not.toContain(day.title);
  });
});
