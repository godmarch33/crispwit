/** Local-calendar date helpers. Keys are YYYY-MM-DD in the user's own time zone. */
export type DateKey = string;

const pad = (n: number) => String(n).padStart(2, "0");

/** The local calendar day of `d` as YYYY-MM-DD. */
export function toKey(d: Date): DateKey {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Local midnight at the start of `key`. */
export function fromKey(key: DateKey): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

/** The day `n` calendar days after `key` (before it when `n` is negative), safe across DST changes. */
export function addDays(key: DateKey, n: number): DateKey {
  const d = fromKey(key);
  d.setDate(d.getDate() + n);
  return toKey(d);
}

/** Whole calendar days from `a` to `b`: positive when `b` is later, safe across DST changes. */
export function daysBetween(a: DateKey, b: DateKey): number {
  return Math.round((fromKey(b).getTime() - fromKey(a).getTime()) / 86_400_000);
}

/** Monday-first week containing `key`. */
export function weekOf(key: DateKey): DateKey[] {
  const offset = (fromKey(key).getDay() + 6) % 7;
  const monday = addDays(key, -offset);
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
}

/** The Today header date, e.g. "Wednesday, Dec 9". */
export function longDate(key: DateKey): string {
  return fromKey(key).toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });
}

/** A date as policies write it, e.g. "December 9, 2026". */
export function fullDate(key: DateKey): string {
  return fromKey(key).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}
