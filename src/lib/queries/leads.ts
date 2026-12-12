import "server-only";

import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type { LeadFilters, LeadSortDirection, LeadSortField } from "@/lib/validations/lead";

export const PAGE_SIZE = 10;

type LeadQueryParams = {
  organizationId: string;
  filters: LeadFilters;
};

function buildWhere({ organizationId, filters }: LeadQueryParams): Prisma.LeadWhereInput {
  const where: Prisma.LeadWhereInput = { organizationId };

  if (filters.status) where.status = filters.status;
  if (filters.source) where.source = filters.source;
  if (filters.priority) where.priority = filters.priority;

  if (filters.q) {
    where.OR = [
      { name: { contains: filters.q, mode: "insensitive" } },
      { email: { contains: filters.q, mode: "insensitive" } },
      { company: { contains: filters.q, mode: "insensitive" } },
      { notes: { contains: filters.q, mode: "insensitive" } },
    ];
  }

  return where;
}

function buildOrderBy(sort: LeadSortField, order: LeadSortDirection): Prisma.LeadOrderByWithRelationInput[] {
  return [{ [sort]: order }, { createdAt: "desc" }];
}

export async function getLeads({ organizationId, filters }: LeadQueryParams) {
  const page = filters.page;
  return prisma.lead.findMany({
    where: buildWhere({ organizationId, filters }),
    orderBy: buildOrderBy(filters.sort, filters.order),
    skip: (page - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
  });
}

export async function countLeads({ organizationId, filters }: LeadQueryParams) {
  return prisma.lead.count({ where: buildWhere({ organizationId, filters }) });
}

export async function getPipelineLeads(organizationId: string) {
  return prisma.lead.findMany({
    where: { organizationId },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      company: true,
      budget: true,
      status: true,
      priority: true,
      createdAt: true,
    },
  });
}

export async function getSentEmailsForLead(options: {
  organizationId: string;
  leadId: string;
}) {
  const { organizationId, leadId } = options;
  const emails = await prisma.sentEmail.findMany({
    where: { organizationId, leadId },
    orderBy: { sentAt: "desc" },
    take: 50,
    select: {
      id: true,
      to: true,
      subject: true,
      sentAt: true,
      trigger: true,
      followUpId: true,
    },
  });
  return emails.map((email) => ({
    id: email.id,
    to: email.to,
    subject: email.subject,
    sentAt: email.sentAt.toISOString(),
    trigger: email.trigger,
  }));
}
