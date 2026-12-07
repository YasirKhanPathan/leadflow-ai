import { describe, expect, it } from "vitest";
import { loginSchema, registerSchema } from "../src/lib/validations/auth";

const validRegister = {
  name: "Jane",
  organizationName: "Jane's Agency",
  email: "jane@example.com",
  password: "password1",
};

describe("registerSchema — password length", () => {
  it("7-character password FAILS (minimum is 8)", () => {
    const result = registerSchema.safeParse({
      ...validRegister,
      password: "pass123",
    });
    expect(result.success).toBe(false);
  });

  it("8-character password passes (boundary)", () => {
    const result = registerSchema.safeParse({
      ...validRegister,
      password: "pass1234",
    });
    expect(result.success).toBe(true);
  });

  it("73-character password FAILS (maximum is 72, bcrypt limit)", () => {
    const result = registerSchema.safeParse({
      ...validRegister,
      password: "p".repeat(73),
    });
    expect(result.success).toBe(false);
  });

  it("72-character password passes (boundary)", () => {
    const result = registerSchema.safeParse({
      ...validRegister,
      password: "p".repeat(72),
    });
    expect(result.success).toBe(true);
  });
});

describe("registerSchema — fields", () => {
  it("valid register passes", () => {
    expect(registerSchema.safeParse(validRegister).success).toBe(true);
  });

  it("missing name fails", () => {
    const { name: _omit, ...rest } = validRegister;
    expect(registerSchema.safeParse(rest).success).toBe(false);
  });

  it("invalid email fails", () => {
    expect(
      registerSchema.safeParse({ ...validRegister, email: "nope" }).success,
    ).toBe(false);
  });

  it("missing organizationName fails", () => {
    const { organizationName: _omit, ...rest } = validRegister;
    expect(registerSchema.safeParse(rest).success).toBe(false);
  });
});

describe("loginSchema", () => {
  it("valid login passes", () => {
    const result = loginSchema.safeParse({
      email: "jane@example.com",
      password: "x",
    });
    expect(result.success).toBe(true);
  });

  it("invalid email fails", () => {
    expect(
      loginSchema.safeParse({ email: "nope", password: "x" }).success,
    ).toBe(false);
  });

  it("empty password fails (min 1)", () => {
    expect(
      loginSchema.safeParse({ email: "jane@example.com", password: "" }).success,
    ).toBe(false);
  });
});
