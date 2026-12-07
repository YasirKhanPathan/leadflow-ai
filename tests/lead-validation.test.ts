import { describe, expect, it } from "vitest";
import { leadSchema } from "../src/lib/validations/lead";

const validBase = {
  name: "Acme Corp",
  email: "acme@example.com",
};

describe("leadSchema — valid inputs", () => {
  it("minimal lead (name + email) passes", () => {
    const result = leadSchema.safeParse(validBase);
    expect(result.success).toBe(true);
  });

  it("empty optional fields transform to null (never empty string)", () => {
    const result = leadSchema.safeParse({
      ...validBase,
      company: "",
      serviceNeeded: "  ",
      notes: "",
      inquiry: "",
      budget: "",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.company).toBeNull();
      expect(result.data.serviceNeeded).toBeNull();
      expect(result.data.notes).toBeNull();
      expect(result.data.inquiry).toBeNull();
      expect(result.data.budget).toBeNull();
    }
  });

  it("status defaults to NEW, source to OTHER, priority to MEDIUM", () => {
    const result = leadSchema.safeParse(validBase);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.status).toBe("NEW");
      expect(result.data.source).toBe("OTHER");
      expect(result.data.priority).toBe("MEDIUM");
    }
  });

  it("budget exactly 10000000 passes (the Decimal(12,2) cap)", () => {
    const result = leadSchema.safeParse({ ...validBase, budget: 10000000 });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.budget).toBe(10000000);
    }
  });

  it("inquiry of exactly 20000 chars passes", () => {
    const result = leadSchema.safeParse({ ...validBase, inquiry: "a".repeat(20000) });
    expect(result.success).toBe(true);
  });

  it("lowercases and trims the email", () => {
    const result = leadSchema.safeParse({
      ...validBase,
      email: "  ACME@Example.COM  ",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.email).toBe("acme@example.com");
    }
  });
});

describe("leadSchema — invalid inputs", () => {
  it("empty name fails", () => {
    const result = leadSchema.safeParse({ ...validBase, name: "" });
    expect(result.success).toBe(false);
  });

  it("bad email fails", () => {
    const result = leadSchema.safeParse({ ...validBase, email: "not-an-email" });
    expect(result.success).toBe(false);
  });

  it('budget "abc" fails', () => {
    const result = leadSchema.safeParse({ ...validBase, budget: "abc" });
    expect(result.success).toBe(false);
  });

  it("budget -5 fails", () => {
    const result = leadSchema.safeParse({ ...validBase, budget: -5 });
    expect(result.success).toBe(false);
  });

  it("budget 10000001 fails (above the Decimal(12,2) cap)", () => {
    const result = leadSchema.safeParse({ ...validBase, budget: 10000001 });
    expect(result.success).toBe(false);
  });

  it("inquiry of 20001 chars fails (max 20000 enforced)", () => {
    const result = leadSchema.safeParse({ ...validBase, inquiry: "a".repeat(20001) });
    expect(result.success).toBe(false);
  });
});
