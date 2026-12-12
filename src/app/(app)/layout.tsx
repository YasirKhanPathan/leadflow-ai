import { AppSidebar } from "@/components/layout/app-sidebar";
import { requireAuth } from "@/lib/auth";
import { getFollowUpCounts } from "@/lib/queries/follow-ups";

export const instant = false;

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireAuth();
  const counts = await getFollowUpCounts({
    organizationId: user.organizationId,
  });
  const attention = counts.overdue + counts.today;

  return (
    <div className="min-h-screen bg-background">
      <AppSidebar
        userEmail={user.email ?? ""}
        attention={attention}
      />
      <div className="md:pl-60">
        <main className="mx-auto w-full max-w-6xl px-4 py-6 md:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
