import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { addDays } from "@/lib/dates";
import type { Progress } from "@/lib/progress";
import { finished, storeProgress } from "@/test/fixtures";
import { HomeScreenHint } from "./HomeScreenHint";
import { TodayView } from "./TodayView";

const SAFARI =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1";
const HINT = "Keep Crispwit one tap away";
const today = "2026-12-09";

/** A player who started `played` days ago and finished `done` of those days; today is not played yet. */
function playerWith(played: number, done: number): Progress {
  const start = addDays(today, -played);
  const progress: Progress = { v: 1, start, days: {} };
  const days = Object.fromEntries(Array.from({ length: done }, (_, i) => addDays(start, i)).map((key) => [key, finished(progress, key, "win")]));
  return { ...progress, days };
}

/** Safari on an iPhone, outside a Home Screen app. */
function inIPhoneSafari() {
  Object.defineProperty(navigator, "standalone", { value: false, configurable: true });
  vi.spyOn(navigator, "userAgent", "get").mockReturnValue(SAFARI);
}

describe("HomeScreenHint", () => {
  it("tells the player where to tap, since Safari has no install button", () => {
    render(<HomeScreenHint onDismiss={() => {}} />);
    const hint = screen.getByRole("region", { name: HINT });
    expect(hint).toHaveTextContent("Tap Share, then Add to Home Screen.");
  });

  it("points to the three dots, where Safari on iOS 26 keeps Share", () => {
    render(<HomeScreenHint onDismiss={() => {}} />);
    expect(screen.getByRole("region", { name: HINT })).toHaveTextContent("No Share button? Tap the three dots first.");
  });

  it("closes with Got it", async () => {
    const onDismiss = vi.fn();
    render(<HomeScreenHint onDismiss={onDismiss} />);
    await userEvent.click(screen.getByRole("button", { name: "Got it" }));
    expect(onDismiss).toHaveBeenCalledOnce();
  });
});

describe("Today and the Home Screen hint", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 11, 9, 10));
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    Reflect.deleteProperty(navigator, "standalone");
  });

  it("shows on an iPhone once three days are finished", () => {
    inIPhoneSafari();
    storeProgress(playerWith(3, 3));
    render(<TodayView />);
    expect(screen.getByRole("region", { name: HINT })).toBeInTheDocument();
  });

  it("waits for the third finished day", () => {
    inIPhoneSafari();
    storeProgress(playerWith(3, 2));
    render(<TodayView />);
    expect(screen.queryByRole("region", { name: HINT })).not.toBeInTheDocument();
  });

  it("stays closed after Got it, on this phone", async () => {
    inIPhoneSafari();
    storeProgress(playerWith(3, 3));
    const first = render(<TodayView />);
    await userEvent.click(screen.getByRole("button", { name: "Got it" }));
    expect(screen.queryByRole("region", { name: HINT })).not.toBeInTheDocument();

    first.unmount();
    render(<TodayView />);
    expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: HINT })).not.toBeInTheDocument();
  });

  it("never shows in browsers that can't add to the Home Screen", () => {
    storeProgress(playerWith(5, 5));
    render(<TodayView />);
    expect(screen.queryByRole("region", { name: HINT })).not.toBeInTheDocument();
  });
});
