import type { LucideIcon } from "lucide-react";
import {
  CalendarClockIcon,
  CheckCircleIcon,
  CircleUserIcon,
  SendIcon,
  SparklesIcon,
} from "lucide-react";
import type { LeadSource, SentEmailTrigger } from "@prisma/client";
import type { FollowUpRow } from "@/lib/queries/follow-ups";
import { formatDateWithTime } from "@/lib/format";
import { leadSourceLabel } from "@/lib/labels";

type TimelineLead = {
  source: LeadSource;
  createdAt: string;
  aiAnalyzedAt: string | null;
};

type TimelineEmail = {
  id: string;
  to: string;
  subject: string;
  sentAt: string;
  trigger: SentEmailTrigger;
};

const TRIGGER_LABELS: Record<SentEmailTrigger, string> = {
  MANUAL: "manual",
  AUTO_SEND: "auto-send",
  FOLLOW_UP: "from follow-up",
};

type TimelineEvent = {
  id: string;
  date: string;
  icon: LucideIcon;
  title: string;
  description?: string;
};

function buildEvents(
  lead: TimelineLead,
  emails: TimelineEmail[],
  followUps: { open: FollowUpRow[]; completed: FollowUpRow[] },
): TimelineEvent[] {
  const events: TimelineEvent[] = [
    {
      id: "created",
      date: lead.createdAt,
      icon: CircleUserIcon,
      title: "Lead created",
      description: leadSourceLabel[lead.source],
    },
  ];

  if (lead.aiAnalyzedAt) {
    events.push({
      id: "ai-analysis",
      date: lead.aiAnalyzedAt,
      icon: SparklesIcon,
      title: "AI analysis complete",
    });
  }

  for (const email of emails) {
    events.push({
      id: `email-${email.id}`,
      date: email.sentAt,
      icon: SendIcon,
      title: `Email sent to ${email.to}`,
      description:
        email.trigger === "MANUAL"
          ? email.subject
          : `${email.subject} · ${TRIGGER_LABELS[email.trigger]}`,
    });
  }

  for (const row of followUps.open) {
    events.push({
      id: `follow-up-${row.id}`,
      date: row.dueDate,
      icon: CalendarClockIcon,
      title: row.title ? `Follow-up: ${row.title}` : "Follow-up due",
    });
  }

  for (const row of followUps.completed) {
    events.push({
      id: `follow-up-${row.id}`,
      date: row.completedAt ?? row.dueDate,
      icon: CheckCircleIcon,
      title: row.title ? `Follow-up completed: ${row.title}` : "Follow-up completed",
    });
  }

  return events.sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  );
}

export function ActivityTimeline({
  lead,
  emails,
  followUps,
}: {
  lead: TimelineLead;
  emails: TimelineEmail[];
  followUps: { open: FollowUpRow[]; completed: FollowUpRow[] };
}) {
  const events = buildEvents(lead, emails, followUps);

  return (
    <section className="rounded-xl border bg-background p-4">
      <h2 className="text-base font-semibold">Activity</h2>
      <ol className="mt-4 ml-3.5 space-y-5 border-l border-dashed border-border pl-6">
        {events.map((event) => {
          const Icon = event.icon;
          return (
            <li key={event.id} className="relative">
              <span className="absolute top-0 -left-[38px] flex size-7 items-center justify-center rounded-full border bg-background">
                <Icon className="size-3.5 text-muted-foreground" />
              </span>
              <p className="text-sm font-medium">{event.title}</p>
              {event.description ? (
                <p className="text-sm text-muted-foreground">
                  {event.description}
                </p>
              ) : null}
              <p className="text-xs text-muted-foreground">
                {formatDateWithTime(event.date)}
              </p>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
