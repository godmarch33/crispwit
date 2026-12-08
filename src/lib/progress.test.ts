import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DAYS } from "@/content/days";
import { makeDay, outcomesFor } from "@/test/fixtures";
import { WEEKLY_GOAL, dayById, dayFor, dayState, puzzleNumber, type Progress } from "./progress";

const KEY = "crispwit:progress:v1";
const progress = (start: string): Progress => ({ v: 1, start, days: {} });

describe("dayState", () => {
  const day = makeDay();
  const done = (outcomes: Record<string, "solved" | "hinted" | "missed">) => ({ dayId: day.id, outcomes, step: 6, doneAt: "x" });

  it("is null until the day is finished", () => {
    expect(dayState(undefined, day)).toBeNull();
    expect(dayState({ dayId: day.id, outcomes: outcomesFor(day, "star"), step: 5 }, day)).toBeNull();
  });

  it("is star when every task and the bonus were solved on your own", () => {
    expect(dayState(done(outcomesFor(day, "star")), day)).toBe("star");
  });

  it("is win when the core tasks were solved on your own, whatever the bonus did", () => {
    const core = outcomesFor(day, "win");
    expect(dayState(done(core), day)).toBe("win");
    expect(dayState(done({ ...core, [day.star.id]: "hinted" }), day)).toBe("win");
    expect(dayState(done({ ...core, [day.star.id]: "missed" }), day)).toBe("win");
  });

  it("is hint when any core task needed help, was missed or is missing", () => {
    const core = outcomesFor(day, "win");
    expect(dayState(done({ ...core, [day.tasks[0].id]: "hinted" }), day)).toBe("hint");
    expect(dayState(done({ ...core, [day.tasks[2].id]: "missed" }), day)).toBe("hint");
    const withoutOne = { ...core };
    delete withoutOne[day.tasks[1].id];
    expect(dayState(done(withoutOne), day)).toBe("hint");
    // a solved bonus does not make up for a hinted core task
    expect(dayState(done({ ...outcomesFor(day, "star"), [day.tasks[0].id]: "hinted" }), day)).toBe("hint");
  });
});

describe("dayFor", () => {
  it("plays the days in order from the start date and then repeats", () => {
    const p = progress("2026-12-07");
    expect(dayFor(p, "2026-12-07")).toBe(DAYS[0]);
    expect(dayFor(p, "2026-12-08")).toBe(DAYS[1 % DAYS.length]);
    const lap = new Date(2026, 11, 7 + DAYS.length);
    const key = `${lap.getFullYear()}-${String(lap.getMonth() + 1).padStart(2, "0")}-${String(lap.getDate()).padStart(2, "0")}`;
    expect(dayFor(p, key)).toBe(DAYS[0]);
  });

  it("gives the first day for dates before the start", () => {
    expect(dayFor(progress("2026-12-07"), "2026-12-01")).toBe(DAYS[0]);
  });
});

describe("dayById", () => {
  it("finds a day by id and falls back to the first", () => {
    expect(dayById(DAYS[DAYS.length - 1].id)).toBe(DAYS[DAYS.length - 1]);
    expect(dayById("no-such-day")).toBe(DAYS[0]);
  });
});

describe("puzzleNumber", () => {
  it("counts from 2026-12-01 as No. 1", () => {
    expect(puzzleNumber("2026-12-01")).toBe(1);
    expect(puzzleNumber("2026-12-09")).toBe(9);
    expect(puzzleNumber("2027-01-01")).toBe(32);
  });
});

it("WEEKLY_GOAL is 5 of 7", () => {
  expect(WEEKLY_GOAL).toBe(5);
});

describe("store", () => {
  /** In-memory localStorage; `blocked` throws like Safari private mode. */
  function storage(initial: Record<string, string> = {}, blocked = false) {
    const data = new Map(Object.entries(initial));
    const guard = () => {
      if (blocked) throw new DOMException("blocked", "SecurityError");
    };
    return {
      data,
      getItem: (k: string) => (guard(), data.get(k) ?? null),
      setItem: (k: string, v: string) => (guard(), void data.set(k, v)),
      removeItem: (k: string) => void data.delete(k),
    };
  }
  /** A fresh copy of the module, so its in-memory cache starts empty. */
  async function load(s: ReturnType<typeof storage>) {
    vi.resetModules();
    vi.stubGlobal("localStorage", s);
    return import("./progress");
  }
  const saved = (s: ReturnType<typeof storage>) => JSON.parse(s.data.get(KEY)!) as Progress;

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 11, 9, 23, 30)); // late evening, local time
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("todayKey is the local date", async () => {
    const { todayKey } = await load(storage());
    expect(todayKey()).toBe("2026-12-09");
  });

  it("updateDay starts a record at step 0 and saves it, starting the user today", async () => {
    const s = storage();
    const { updateDay } = await load(s);
    const seen = vi.fn((r) => ({ ...r, step: 1 }));
    updateDay("2026-12-09", "base-rates", seen);
    expect(seen).toHaveBeenCalledWith({ dayId: "base-rates", outcomes: {}, step: 0 });
    expect(saved(s)).toEqual({ v: 1, start: "2026-12-09", days: { "2026-12-09": { dayId: "base-rates", outcomes: {}, step: 1 } } });
  });

  it("updateDay changes an existing record and keeps other days", async () => {
    const before: Progress = {
      v: 1,
      start: "2026-12-01",
      days: {
        "2026-12-08": { dayId: "a", outcomes: { x: "solved" }, step: 6, doneAt: "t" },
        "2026-12-09": { dayId: "b", outcomes: { y: "hinted" }, step: 2 },
      },
    };
    const s = storage({ [KEY]: JSON.stringify(before) });
    const { updateDay } = await load(s);
    updateDay("2026-12-09", "b", (r) => ({ ...r, outcomes: { ...r.outcomes, z: "missed" }, step: 3 }));
    expect(saved(s)).toEqual({
      ...before,
      days: { ...before.days, "2026-12-09": { dayId: "b", outcomes: { y: "hinted", z: "missed" }, step: 3 } },
    });
  });

  it.each([
    ["broken JSON", "{not json"],
    ["an unknown version", JSON.stringify({ v: 2, start: "2026-01-01", days: { "2026-01-01": {} } })],
  ])("starts fresh over %s", async (_, raw) => {
    const s = storage({ [KEY]: raw });
    const { updateDay } = await load(s);
    updateDay("2026-12-09", "a", (r) => r);
    expect(saved(s)).toEqual({ v: 1, start: "2026-12-09", days: { "2026-12-09": { dayId: "a", outcomes: {}, step: 0 } } });
  });

  it("keeps working in memory when storage is blocked", async () => {
    const s = storage({}, true);
    const { updateDay } = await load(s);
    updateDay("2026-12-09", "a", (r) => ({ ...r, step: 2 }));
    const seen = vi.fn((r) => r);
    updateDay("2026-12-09", "a", seen);
    expect(seen).toHaveBeenCalledWith({ dayId: "a", outcomes: {}, step: 2 });
    expect(s.data.size).toBe(0);
  });

  it("resetProgress clears every day and restarts today", async () => {
    const s = storage({ [KEY]: JSON.stringify({ v: 1, start: "2026-11-01", days: { "2026-11-01": { dayId: "a", outcomes: {}, step: 6 } } }) });
    const { resetProgress } = await load(s);
    resetProgress();
    expect(saved(s)).toEqual({ v: 1, start: "2026-12-09", days: {} });
  });
});
