import { describe, expect, it } from "vitest";
import { formatCurrency, formatDate } from "../src/lib/format";

describe("formatCurrency", () => {
  it("formats a number as US currency", () => {
    expect(formatCurrency(1234.56)).toBe("$1,234.56");
  });

  it("formats a string input", () => {
    expect(formatCurrency("1234.56")).toBe("$1,234.56");
  });

  it("null returns an empty string (component decides the placeholder)", () => {
    expect(formatCurrency(null)).toBe("");
  });

  it('empty string returns an empty string', () => {
    expect(formatCurrency("")).toBe("");
  });

  it("non-numeric string returns an empty string", () => {
    expect(formatCurrency("abc")).toBe("");
  });
});

describe("formatDate", () => {
  // The noon-UTC input keeps the calendar day stable for timezones UTC-11..UTC+11.
  it('returns "Mon D, YYYY" style', () => {
    expect(formatDate("2026-01-05T12:00:00Z")).toBe("Jan 5, 2026");
  });

  it("formats another known date", () => {
    expect(formatDate("2026-12-25T12:00:00Z")).toBe("Dec 25, 2026");
  });
});
