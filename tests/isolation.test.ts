/**
 * Tenant-isolation test — runs against the real dev DATABASE_URL.
 *
 * SCOPE RULE: this test may only touch the two throwaway organizations it
 * creates ("TEST-ISOLATION-A-*" / "TEST-ISOLATION-B-*"). afterAll cleanup
 * deletes ONLY rows belonging to those two org ids (Postgres cascades to
 * users/leads/follow-ups). It never touches the demo org or any real data,
 * and performs no unfiltered deletes.
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "../src/lib/prisma";

const runId = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

let orgA: { id: string };
let orgB: { id: string };
let userAId: string;
let leadAId: string;
let followUpAId: string;

beforeAll(async () => {
  orgA = await prisma.organization.create({
    data: { name: `TEST-ISOLATION-A-${runId}` },
  });
  orgB = await prisma.organization.create({
    data: { name: `TEST-ISOLATION-B-${runId}` },
  });
  const userA = await prisma.user.create({
    data: {
      email: `isolation-a-${runId}@example.com`,
      passwordHash: "not-a-real-hash-test-only",
      name: "Isolation A",
      role: "OWNER",
      organizationId: orgA.id,
    },
  });
  userAId = userA.id;
  const leadA = await prisma.lead.create({
    data: {
      organizationId: orgA.id,
      name: "Secret lead",
      email: `secret-${runId}@example.com`,
      budget: 5000,
    },
  });
  leadAId = leadA.id;
  const followUpA = await prisma.followUp.create({
    data: {
      organizationId: orgA.id,
      leadId: leadA.id,
      createdById: userAId,
      title: "Isolation follow-up",
      dueDate: new Date(),
    },
  });
  followUpAId = followUpA.id;
});

afterAll(async () => {
  if (!orgA || !orgB) return; // setup failed — nothing owned by us to clean
  // Org-level delete cascades to users, leads, and follow-ups.
  const deleted = await prisma.organization.deleteMany({
    where: { id: { in: [orgA.id, orgB.id] } },
  });
  expect(deleted.count, "cleanup should have removed exactly the two test orgs").toBe(2);
  await prisma.$disconnect();
});

describe("tenant isolation (DB-level query scoping)", () => {
  it("org B sees zero leads of org A", () => {
    return prisma.lead
      .findMany({ where: { organizationId: orgB.id } })
      .then((rows) =>
        expect(rows.length, "org B could read org A's lead — TENANCY BROKEN").toBe(0),
      );
  });

  it("org B cannot fetch org A's lead by id", () => {
    return prisma.lead
      .findFirst({ where: { id: leadAId, organizationId: orgB.id } })
      .then((row) =>
        expect(row, "org B read org A's lead via findFirst — TENANCY BROKEN").toBeNull(),
      );
  });

  it("org B cannot update or delete org A's lead", () => {
    return Promise.all([
      prisma.lead.updateMany({
        where: { id: leadAId, organizationId: orgB.id },
        data: { priority: "HIGH" },
      }),
      prisma.lead.deleteMany({
        where: { id: leadAId, organizationId: orgB.id },
      }),
    ]).then(([updated, deleted]) => {
      expect(
        updated.count,
        "org B updated org A's lead — TENANCY BROKEN",
      ).toBe(0);
      expect(
        deleted.count,
        "org B deleted org A's lead — TENANCY BROKEN",
      ).toBe(0);
    });
  });

  it("org B sees zero follow-ups and cannot touch org A's follow-up", () => {
    return Promise.all([
      prisma.followUp.findMany({ where: { organizationId: orgB.id } }),
      prisma.followUp.updateMany({
        where: { id: followUpAId, organizationId: orgB.id },
        data: { status: "COMPLETED" },
      }),
    ]).then(([rows, updated]) => {
      expect(
        rows.length,
        "org B could read org A's follow-up — TENANCY BROKEN",
      ).toBe(0);
      expect(
        updated.count,
        "org B modified org A's follow-up — TENANCY BROKEN",
      ).toBe(0);
    });
  });

  it("org A sees exactly its own lead and can update it", () => {
    return prisma.lead
      .findMany({ where: { organizationId: orgA.id } })
      .then((rows) => {
        expect(
          rows.length,
          "org A should see exactly its own lead",
        ).toBe(1);
        expect(rows[0]?.name).toBe("Secret lead");
        expect(rows[0]?.budget?.toNumber()).toBe(5000);
        return prisma.lead.updateMany({
          where: { id: leadAId, organizationId: orgA.id },
          data: { priority: "HIGH" },
        });
      })
      .then((updated) =>
        expect(updated.count, "org A's own update must apply").toBe(1),
      );
  });
});
