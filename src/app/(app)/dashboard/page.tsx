import Link from "next/link";
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  CalendarClock,
  Minus,
  Percent,
  Trophy,
  UserPlus,
  Users,
  type LucideIcon,
} from "lucide-react";
import { requireAuth } from "@/lib/auth";
import { buttonVariants } from "@/components/ui/button";
import { getDashboardData } from "@/lib/queries/dashboard";
import { prisma } from "@/lib/prisma";
import { cn } from "@/lib/utils";
import {
  dashboardRangeSchema,
  resolveDashboardRange,
} from "@/lib/validations/dashboard";
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { RangeControl } from "@/components/dashboard/range-control";
import { LeadsOverTimeChart } from "@/components/dashboard/leads-over-time-chart";
import { PipelineChart } from "@/components/dashboard/pipeline-chart";
import { SourceChart } from "@/components/dashboard/source-chart";
import { SettingsCard } from "@/components/dashboard/settings-card";

function formatConversion(rate: number | null): string {
  if (rate === null) return "—";
  return `${Math.round(rate * 100)}%`;
}

type Delta = { current: number; previous: number };

function DeltaChip({ delta }: { delta: Delta }) {
  const { current, previous } = delta;
  const diff = current - previous;
  const direction = diff > 0 ? "up" : diff < 0 ? "down" : "flat";
  const Icon =
    direction === "up" ? ArrowUpRight : direction === "down" ? ArrowDownRight : Minus;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium",
        direction === "up" &&
          "bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-400",
        direction === "down" &&
          "bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400",
        direction === "flat" && "bg-muted text-muted-foreground",
      )}
    >
      <Icon className="h-3 w-3" />
      {diff > 0 ? `+${diff}` : diff < 0 ? diff : "0"}
      <span className="font-normal opacity-70">vs prev</span>
    </span>
  );
}

function KpiCard({
  title,
  value,
  sublabel,
  icon: Icon,
  delta,
  href,
}: {
  title: string;
  value: string;
  sublabel: string;
  icon?: LucideIcon;
  delta?: Delta;
  href?: string;
}) {
  const body = (
    <>
      <CardHeader>
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        {Icon ? (
          <CardAction>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Icon className="h-4 w-4" />
            </span>
          </CardAction>
        ) : null}
      </CardHeader>
      <CardContent>
        <div className="flex items-baseline gap-2">
          <p className="text-3xl font-semibold tracking-tight">{value}</p>
          {delta ? <DeltaChip delta={delta} /> : null}
        </div>
        <p className="mt-1 text-xs text-muted-foreground">{sublabel}</p>
      </CardContent>
    </>
  );
  if (href) {
    return (
      <Link href={href} className="block">
        <Card className="transition-colors hover:bg-muted/40">{body}</Card>
      </Link>
    );
  }
  return <Card>{body}</Card>;
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireAuth();
  const raw = await searchParams;
  const parsed = dashboardRangeSchema.parse({
    range: typeof raw.range === "string" ? raw.range : undefined,
    from: typeof raw.from === "string" ? raw.from : undefined,
    to: typeof raw.to === "string" ? raw.to : undefined,
  });
  const range = resolveDashboardRange(parsed);

  const [organization, data] = await Promise.all([
    prisma.organization.findUnique({
      where: { id: user.organizationId },
      select: { name: true },
    }),
    getDashboardData({
      organizationId: user.organizationId,
      from: range.from,
      to: range.to,
    }),
  ]);

  const { kpis } = data;
  const isEmpty = kpis.totalLeads === 0;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Organization: {organization?.name ?? "Unknown"}
          </p>
        </div>
        <RangeControl
          currentRange={range.rangeParam}
          currentFrom={range.fromParam}
          currentTo={range.toParam}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <KpiCard
          title="Total leads"
          value={String(kpis.totalLeads)}
          sublabel="All time"
          icon={Users}
          href="/leads"
        />
        <KpiCard
          title="New leads"
          value={String(kpis.newInRange)}
          sublabel="In range"
          icon={UserPlus}
          delta={{ current: kpis.newInRange, previous: kpis.newInRangePrev }}
        />
        <KpiCard
          title="Won"
          value={String(kpis.wonInRange)}
          sublabel="In range"
          icon={Trophy}
          delta={{ current: kpis.wonInRange, previous: kpis.wonInRangePrev }}
        />
        <KpiCard
          title="Conversion rate"
          value={formatConversion(kpis.conversionRate)}
          sublabel="Won / (Won + Lost) — all time"
          icon={Percent}
        />
        <KpiCard
          title="Overdue follow-ups"
          value={String(kpis.overdueFollowUps)}
          sublabel="Current"
          icon={AlertTriangle}
          href="/follow-ups?tab=overdue"
        />
        <KpiCard
          title="Due today"
          value={String(kpis.dueTodayFollowUps)}
          sublabel="Current"
          icon={CalendarClock}
          href="/follow-ups?tab=today"
        />
      </div>

      {isEmpty ? (
        <Card className="flex flex-col items-center gap-4 py-12 text-center">
          <CardContent>
            <p className="text-lg font-medium">No leads yet</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Add your first lead to start tracking your pipeline and see
              analytics here.
            </p>
            <Link
              href="/leads"
              className={cn(
                buttonVariants({ variant: "default", size: "default" }),
                "mt-4",
              )}
            >
              Add your first lead
            </Link>
          </CardContent>
        </Card>
      ) : (
        <>
          <SettingsCard userEmail={user.email ?? ""} autoSend={user.autoSend ?? false} />
          <div className="flex flex-col gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Leads over time</CardTitle>
              </CardHeader>
              <CardContent>
                <LeadsOverTimeChart data={data.leadsOverTime} />
              </CardContent>
            </Card>
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Pipeline</CardTitle>
                </CardHeader>
                <CardContent>
                  <PipelineChart data={data.pipeline} />
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Sources</CardTitle>
                </CardHeader>
                <CardContent>
                  <SourceChart data={data.sources} />
                </CardContent>
              </Card>
            </div>
          </div>
        </>
      )}
    </div>
  );
}