"use client";

import { useSyncExternalStore } from "react";
import { DAYS } from "@/content/days";
import { daysBetween, toKey, type DateKey } from "@/lib/dates";
import type { Day, DayState, Outcome } from "@/lib/types";

/**
 * MVP progress store in localStorage. It moves to Supabase once sign-in lands;
 * the shape is kept small so it can be uploaded as-is.
 */
export type DayRecord = {
  dayId: string;
  outcomes: Record<string, Outcome>;
  /** Screen to resume on: 0 idea, 1-3 tasks, 4 bonus offer, 5 bonus task, 6 result. */
  step: number;
  starSkipped?: boolean;
  doneAt?: string;
};

/** Everything stored for one player: the day they started and a record per played date. */
export type Progress = { v: 1; start: DateKey; days: Record<DateKey, DayRecord> };

/** The localStorage item that holds the progress. Its name is public (any visitor sees it in devtools). */
// deepcode ignore HardcodedNonCryptoSecret: a localStorage item name, not a secret (docs/security.md)
const KEY = "crispwit:progress:v1";
/** Puzzle numbers on the share card count from this date, like “Wordle #1234”. */
const EPOCH: DateKey = "2026-12-01";
/** Days to finish each week for the week to count as done. */
export const WEEKLY_GOAL = 5;

let cachedRaw: string | null | undefined;
let cached: Progress | null = null;
const listeners = new Set<() => void>();

function read(): Progress {
  let raw: string | null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    // Storage blocked (private mode, embedded view): keep progress in memory only.
    cached ??= { v: 1, start: toKey(new Date()), days: {} };
    return cached;
  }
  if (raw === cachedRaw && cached) return cached;
  cachedRaw = raw;
  try {
    const parsed = raw ? (JSON.parse(raw) as Progress) : null;
    cached = parsed?.v === 1 ? parsed : { v: 1, start: toKey(new Date()), days: {} };
  } catch {
    cached = { v: 1, start: toKey(new Date()), days: {} };
  }
  return cached;
}

function write(next: Progress) {
  cached = next;
  cachedRaw = JSON.stringify(next);
  try {
    localStorage.setItem(KEY, cachedRaw);
  } catch {
    /* keep working in memory */
  }
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => e.key === KEY && cb();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

/** Null during server render and before hydration, so dates are only read in the browser. */
export function useProgress(): Progress | null {
  return useSyncExternalStore(subscribe, read, () => null);
}

/** Today's local date key. Call it only in the browser, after hydration. */
export function todayKey(): DateKey {
  return toKey(new Date());
}

/** The day played on `key`: days follow in order from the player's start date and then repeat. */
export function dayFor(p: Progress, key: DateKey): Day {
  const n = Math.max(0, daysBetween(p.start, key));
  return DAYS[n % DAYS.length];
}

/** The public puzzle number for `key`, the same for every player (No. 1 is 2026-12-01). */
export function puzzleNumber(key: DateKey): number {
  return daysBetween(EPOCH, key) + 1;
}

/** Applies `change` to the record for `key` (a fresh one at step 0 if there is none), saves it and notifies subscribers. */
export function updateDay(key: DateKey, dayId: string, change: (r: DayRecord) => DayRecord) {
  const p = read();
  const current = p.days[key] ?? { dayId, outcomes: {}, step: 0 };
  write({ ...p, days: { ...p.days, [key]: change(current) } });
}

/** Forgets every played day and starts the player over today. */
export function resetProgress() {
  write({ v: 1, start: toKey(new Date()), days: {} });
}

/** Colour of a finished day. Unfinished days have no state. */
export function dayState(r: DayRecord | undefined, day: Day): DayState | null {
  if (!r?.doneAt) return null;
  const coreClean = day.tasks.every((t) => r.outcomes[t.id] === "solved");
  if (!coreClean) return "hint";
  return r.outcomes[day.star.id] === "solved" ? "star" : "win";
}

/** The day with `id`, or the first day if no day has it (for example, content that was removed). */
export function dayById(id: string): Day {
  return DAYS.find((d) => d.id === id) ?? DAYS[0];
}
