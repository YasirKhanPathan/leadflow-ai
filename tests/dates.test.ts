import { describe, expect, it } from "vitest";
import { bucketOf, getUtcDayBounds } from "../src/lib/dates";

const DAY_MS = 24 * 60 * 60 * 1000;

describe("getUtcDayBounds", () => {
  it("returns true UTC midnight boundaries for a fixed instant", () => {
    const now = new Date(Date.UTC(2026, 11, 7, 13, 45, 30));
    const bounds = getUtcDayBounds(now);

    expect(bounds.startToday.toISOString()).toBe("2026-12-07T00:00:00.000Z");
    expect(bounds.endToday.toISOString()).toBe("2026-12-07T23:59:59.999Z");
  });
});

describe("bucketOf", () => {
  const startToday = new Date(Date.UTC(2026, 0, 5));
  const endToday = new Date(startToday.getTime() + DAY_MS - 1);
  const bounds = { startToday, endToday };

  it("one millisecond before startOfToday is overdue", () => {
    expect(bucketOf(new Date(startToday.getTime() - 1), bounds)).toBe("overdue");
  });

  it("exactly startOfToday is today", () => {
    expect(bucketOf(new Date(startToday.getTime()), bounds)).toBe("today");
  });

  it("exactly endOfToday is today", () => {
    expect(bucketOf(new Date(endToday.getTime()), bounds)).toBe("today");
  });

  it("one millisecond after endOfToday is upcoming", () => {
    expect(bucketOf(new Date(endToday.getTime() + 1), bounds)).toBe("upcoming");
  });
});
