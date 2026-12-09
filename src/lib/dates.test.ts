import { describe, expect, it } from "vitest";
import { addDays, daysBetween, fromKey, fullDate, longDate, toKey, weekOf } from "./dates";

describe("dates", () => {
  it("runs in a US time zone with daylight saving time", () => {
    // vitest.config.mts sets TZ so the DST cases below mean something
    expect(Intl.DateTimeFormat().resolvedOptions().timeZone).toBe("America/New_York");
  });

  it("toKey pads month and day and uses the local calendar", () => {
    expect(toKey(new Date(2026, 0, 5))).toBe("2026-01-05");
    expect(toKey(new Date(2026, 11, 31, 23, 59))).toBe("2026-12-31");
  });

  it("fromKey gives local midnight and round-trips", () => {
    const d = fromKey("2026-03-08");
    expect([d.getFullYear(), d.getMonth(), d.getDate(), d.getHours()]).toEqual([2026, 2, 8, 0]);
    expect(toKey(fromKey("2026-02-28"))).toBe("2026-02-28");
  });

  it("addDays crosses months, years and leap days", () => {
    expect(addDays("2026-01-31", 1)).toBe("2026-02-01");
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2026-01-01", -1)).toBe("2025-12-31");
    expect(addDays("2028-02-28", 1)).toBe("2028-02-29");
    expect(addDays("2026-12-09", 0)).toBe("2026-12-09");
  });

  it("addDays and daysBetween survive daylight saving changes", () => {
    // 2026-03-08 has 23 hours, 2026-11-01 has 25 in New York
    expect(addDays("2026-03-07", 2)).toBe("2026-03-09");
    expect(addDays("2026-10-31", 2)).toBe("2026-11-02");
    expect(daysBetween("2026-03-07", "2026-03-09")).toBe(2);
    expect(daysBetween("2026-10-31", "2026-11-02")).toBe(2);
    expect(daysBetween("2026-01-01", "2027-01-01")).toBe(365);
  });

  it("daysBetween is signed", () => {
    expect(daysBetween("2026-12-09", "2026-12-01")).toBe(-8);
    expect(daysBetween("2026-12-09", "2026-12-09")).toBe(0);
  });

  it("weekOf is the Monday-first week", () => {
    const week = ["2026-12-07", "2026-12-08", "2026-12-09", "2026-12-10", "2026-12-11", "2026-12-12", "2026-12-13"];
    expect(weekOf("2026-12-07")).toEqual(week); // Monday
    expect(weekOf("2026-12-09")).toEqual(week); // Wednesday
    expect(weekOf("2026-12-13")).toEqual(week); // Sunday belongs to the week before the next Monday
    expect(weekOf("2026-12-14")[0]).toBe("2026-12-14");
  });

  it("weekOf spans a year end", () => {
    expect(weekOf("2027-01-01")).toEqual(["2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02", "2027-01-03"]);
  });

  it("longDate reads like the Today header", () => {
    expect(longDate("2026-12-09")).toBe("Wednesday, Dec 9");
  });

  it("fullDate reads like a date in a policy, year included", () => {
    expect(fullDate("2026-12-09")).toBe("December 9, 2026");
    expect(fullDate("2027-03-14")).toBe("March 14, 2027");
  });
});
