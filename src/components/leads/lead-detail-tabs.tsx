"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";

const TAB_KEYS = ["overview", "ai", "activity"] as const;
type DetailTab = (typeof TAB_KEYS)[number];

const TABS: { key: DetailTab; label: string }[] = [
  { key: "overview", label: "Overview" },
  { key: "ai", label: "AI" },
  { key: "activity", label: "Activity" },
];

export function LeadDetailTabs({
  overview,
  ai,
  activity,
}: {
  overview: React.ReactNode;
  ai: React.ReactNode;
  activity: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");
  const defaultValue: DetailTab = TAB_KEYS.includes(
    tabParam as DetailTab,
  )
    ? (tabParam as DetailTab)
    : "overview";

  function handleTabChange(value: string) {
    const next = value as DetailTab;
    const params = new URLSearchParams(searchParams.toString());
    if (next === "overview") {
      params.delete("tab");
    } else {
      params.set("tab", next);
    }
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  return (
    <Tabs defaultValue={defaultValue} onValueChange={handleTabChange}>
      <TabsList variant="line">
        {TABS.map((tab) => (
          <TabsTrigger key={tab.key} value={tab.key}>
            {tab.label}
          </TabsTrigger>
        ))}
      </TabsList>
      <TabsContent value="overview" keepMounted>
        {overview}
      </TabsContent>
      <TabsContent value="ai" keepMounted>
        {ai}
      </TabsContent>
      <TabsContent value="activity" keepMounted>
        {activity}
      </TabsContent>
    </Tabs>
  );
}
