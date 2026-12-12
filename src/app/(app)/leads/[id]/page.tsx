import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon } from "lucide-react";
import { ActivityTimeline } from "@/components/leads/activity-timeline";
import { AiPanel } from "@/components/leads/ai-panel";
import { DeleteLeadButton } from "@/components/leads/delete-lead-button";
import { LeadDetailTabs } from "@/components/leads/lead-detail-tabs";
import { LeadFollowUps } from "@/components/leads/lead-follow-ups";
import { LeadFormDialog } from "@/components/leads/lead-form-dialog";
import { StatusQuickSelect } from "@/components/leads/status-quick-select";
import type { LeadRow } from "@/components/leads/types";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { requireAuth } from "@/lib/auth";
import { formatCurrency, formatDate } from "@/lib/format";
import { leadSourceLabel, leadStatusStyle, priorityStyle } from "@/lib/labels";
import { prisma } from "@/lib/prisma";
import { getFollowUpsForLead } from "@/lib/queries/follow-ups";
import { getSentEmailsForLead } from "@/lib/queries/leads";

function Dash() {
  return <span className="text-muted-foreground">—</span>;
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
      <div className="text-sm">{children}</div>
    </div>
  );
}

export default async function LeadDetailPage({
  params,
}: PageProps<"/leads/[id]">) {
  const user = await requireAuth();
  const { id } = await params;

  const lead = await prisma.lead.findFirst({
    where: { id, organizationId: user.organizationId },
  });
  if (!lead) {
    notFound();
  }

  const [followUps, emails] = await Promise.all([
    getFollowUpsForLead({ organizationId: user.organizationId, leadId: lead.id }),
    getSentEmailsForLead({ organizationId: user.organizationId, leadId: lead.id }),
  ]);
  const openFollowUps = followUps?.open ?? [];
  const completedFollowUps = followUps?.completed ?? [];

  const row: LeadRow = {
    id: lead.id,
    name: lead.name,
    email: lead.email,
    company: lead.company,
    serviceNeeded: lead.serviceNeeded,
    budget: lead.budget ? lead.budget.toString() : null,
    budgetLabel: lead.budget ? formatCurrency(lead.budget.toString()) : null,
    source: lead.source,
    status: lead.status,
    priority: lead.priority,
    notes: lead.notes,
    inquiry: lead.inquiry,
    createdAtLabel: formatDate(lead.createdAt.toISOString()),
  };

  const status = leadStatusStyle[lead.status];
  const priority = priorityStyle[lead.priority];

  return (
    <>
      <div className="sticky top-0 z-10 -mx-4 border-b bg-background/95 px-4 backdrop-blur-sm md:-mx-6 md:px-6 lg:-mx-8 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href="/leads"
              aria-label="Back to leads"
              className={buttonVariants({ variant: "ghost", size: "icon-xs" })}
            >
              <ArrowLeftIcon />
            </Link>
            <div className="min-w-0">
              <h1 className="truncate text-lg font-semibold tracking-tight">
                {lead.name}
              </h1>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <Badge variant={status.variant} className={status.className}>
                  {status.label}
                </Badge>
                <Badge variant={priority.variant} className={priority.className}>
                  {priority.label}
                </Badge>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <StatusQuickSelect
              key={lead.status}
              leadId={lead.id}
              name={lead.name}
              value={lead.status}
            />
            <LeadFormDialog lead={row} />
            <DeleteLeadButton id={lead.id} name={lead.name} />
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-4 pt-4">
        <LeadDetailTabs
          overview={
            <div className="flex flex-col gap-4">
              <div className="grid gap-4 rounded-xl border bg-background p-4 sm:grid-cols-2 lg:grid-cols-3">
                <Field label="Email">{lead.email}</Field>
                <Field label="Company">{lead.company ?? <Dash />}</Field>
                <Field label="Service needed">
                  {lead.serviceNeeded ?? <Dash />}
                </Field>
                <Field label="Budget (USD)">
                  {lead.budget ? formatCurrency(lead.budget.toString()) : <Dash />}
                </Field>
                <Field label="Source">{leadSourceLabel[lead.source]}</Field>
                <Field label="Created">
                  {formatDate(lead.createdAt.toISOString())}
                </Field>
                <div className="sm:col-span-2 lg:col-span-3">
                  <Field label="Notes">
                    {lead.notes ? (
                      <p className="whitespace-pre-wrap">{lead.notes}</p>
                    ) : (
                      <Dash />
                    )}
                  </Field>
                </div>
              </div>
              <div className="space-y-2 rounded-xl border bg-background p-4">
                <h2 className="text-sm font-semibold">Inquiry</h2>
                {lead.inquiry ? (
                  <p className="whitespace-pre-wrap text-sm leading-relaxed">
                    {lead.inquiry}
                  </p>
                ) : (
                  <p className="text-sm italic text-muted-foreground">
                    No inquiry yet — use Edit to add one
                  </p>
                )}
              </div>
            </div>
          }
          ai={
            <AiPanel
              leadId={lead.id}
              leadEmail={lead.email}
              initialAnalysis={
                lead.aiAnalyzedAt && lead.aiSummary
                  ? {
                      summary: lead.aiSummary,
                      service: lead.aiService,
                      budget: lead.aiBudget,
                      timeline: lead.aiTimeline,
                      priority: lead.aiPriority,
                      priorityReason: lead.aiPriorityReason,
                      analyzedAt: lead.aiAnalyzedAt.toISOString(),
                    }
                  : null
              }
              initialDraft={lead.aiDraftReply}
              initialApprovedAt={
                lead.aiReplyApprovedAt ? lead.aiReplyApprovedAt.toISOString() : null
              }
            />
          }
          activity={
            <div className="flex flex-col gap-4">
              <ActivityTimeline
                lead={{
                  source: lead.source,
                  createdAt: lead.createdAt.toISOString(),
                  aiAnalyzedAt: lead.aiAnalyzedAt?.toISOString() ?? null,
                }}
                emails={emails}
                followUps={{
                  open: openFollowUps,
                  completed: completedFollowUps,
                }}
              />
              <LeadFollowUps
                leadId={lead.id}
                open={openFollowUps}
                completed={completedFollowUps}
              />
            </div>
          }
        />
      </div>
    </>
  );
}
