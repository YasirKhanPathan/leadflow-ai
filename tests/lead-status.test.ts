import { describe, expect, it } from "vitest";
import { statusTimestamps } from "../src/lib/lead-status";

describe("statusTimestamps", () => {
  it("WON sets wonAt and leaves lostAt null", () => {
    const before = Date.now();
    const result = statusTimestamps("WON");
    const after = Date.now();

    expect(result.wonAt).toBeInstanceOf(Date);
    if (result.wonAt) {
      expect(result.wonAt.getTime()).toBeGreaterThanOrEqual(before);
      expect(result.wonAt.getTime()).toBeLessThanOrEqual(after);
    }
    expect(result.lostAt).toBeNull();
  });

  it("LOST sets lostAt and leaves wonAt null", () => {
    const before = Date.now();
    const result = statusTimestamps("LOST");
    const after = Date.now();

    expect(result.lostAt).toBeInstanceOf(Date);
    if (result.lostAt) {
      expect(result.lostAt.getTime()).toBeGreaterThanOrEqual(before);
      expect(result.lostAt.getTime()).toBeLessThanOrEqual(after);
    }
    expect(result.wonAt).toBeNull();
  });

  it("CONTACTED leaves both timestamps null", () => {
    const result = statusTimestamps("CONTACTED");
    expect(result.wonAt).toBeNull();
    expect(result.lostAt).toBeNull();
  });

  it("other non-terminal statuses leave both timestamps null", () => {
    for (const status of ["NEW", "QUALIFIED", "PROPOSAL_SENT"] as const) {
      const result = statusTimestamps(status);
      expect(result.wonAt).toBeNull();
      expect(result.lostAt).toBeNull();
    }
  });
});
