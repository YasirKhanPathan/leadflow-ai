import { describe, expect, it } from "vitest";
import {
  createFollowUpSchema,
  rescheduleSchema,
} from "../src/lib/validations/follow-up";

describe("createFollowUpSchema", () => {
  it("valid create passes and transforms dueDate to a Date", () => {
    const result = createFollowUpSchema.safeParse({
      leadId: "lead_123",
      title: "Check in",
      message: "Review the proposal",
      dueDate: "2026-03-15",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.dueDate).toBeInstanceOf(Date);
      expect((result.data.dueDate as Date).toISOString().slice(0, 10)).toBe(
        "2026-03-15",
      );
    }
  });

  it('empty title/message transform to null (the form submits "" for optional fields)', () => {
    const result = createFollowUpSchema.safeParse({
      leadId: "lead_123",
      title: "",
      message: "   ",
      dueDate: "2026-03-15",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.title).toBeNull();
      expect(result.data.message).toBeNull();
    }
  });

  it('impossible date "2026-02-31" FAILS (round-trip refine rejects rollover)', () => {
    const result = createFollowUpSchema.safeParse({
      leadId: "lead_123",
      dueDate: "2026-02-31",
    });
    expect(result.success).toBe(false);
  });

  it('unpadded date "2026-2-5" FAILS (strict YYYY-MM-DD regex)', () => {
    const result = createFollowUpSchema.safeParse({
      leadId: "lead_123",
      dueDate: "2026-2-5",
    });
    expect(result.success).toBe(false);
  });

  it('impossible date "2026-13-01" FAILS', () => {
    const result = createFollowUpSchema.safeParse({
      leadId: "lead_123",
      dueDate: "2026-13-01",
    });
    expect(result.success).toBe(false);
  });

  it("omitted title fails — the action always maps FormData to '' (schema contract)", () => {
    const result = createFollowUpSchema.safeParse({
      leadId: "lead_123",
      dueDate: "2026-03-15",
    });
    expect(result.success).toBe(false);
  });

  it("empty leadId fails", () => {
    const result = createFollowUpSchema.safeParse({
      leadId: "",
      dueDate: "2026-03-15",
    });
    expect(result.success).toBe(false);
  });
});

describe("rescheduleSchema", () => {
  it("valid reschedule passes", () => {
    const result = rescheduleSchema.safeParse({
      id: "fu_123",
      dueDate: "2026-04-01",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.dueDate).toBeInstanceOf(Date);
      expect((result.data.dueDate as Date).toISOString().slice(0, 10)).toBe(
        "2026-04-01",
      );
    }
  });

  it('reschedule to an impossible date "2026-02-31" FAILS', () => {
    const result = rescheduleSchema.safeParse({
      id: "fu_123",
      dueDate: "2026-02-31",
    });
    expect(result.success).toBe(false);
  });
});
