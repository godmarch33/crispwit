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

export type Progress = { v: 1; start: DateKey; days: Record<DateKey, DayRecord> };

const KEY = "crispwit:progress:v1";
/** Puzzle numbers on the share card count from this date, like “Wordle #1234”. */
const EPOCH: DateKey = "2026-12-01";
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

export function todayKey(): DateKey {
  return toKey(new Date());
}

export function dayFor(p: Progress, key: DateKey): Day {
  const n = Math.max(0, daysBetween(p.start, key));
  return DAYS[n % DAYS.length];
}

export function puzzleNumber(key: DateKey): number {
  return daysBetween(EPOCH, key) + 1;
}

export function updateDay(key: DateKey, dayId: string, change: (r: DayRecord) => DayRecord) {
  const p = read();
  const current = p.days[key] ?? { dayId, outcomes: {}, step: 0 };
  write({ ...p, days: { ...p.days, [key]: change(current) } });
}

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

export function dayById(id: string): Day {
  return DAYS.find((d) => d.id === id) ?? DAYS[0];
}
