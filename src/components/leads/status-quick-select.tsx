"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import type { LeadStatus } from "@prisma/client";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { updateLeadStatus } from "@/lib/actions/leads";
import { LEAD_STATUSES, leadStatusStyle } from "@/lib/labels";

const statusItems = LEAD_STATUSES.map((value) => ({
  value,
  label: leadStatusStyle[value].label,
}));

export function StatusQuickSelect({
  leadId,
  name,
  value,
}: {
  leadId: string;
  name: string;
  value: LeadStatus;
}) {
  const [status, setStatus] = useState<LeadStatus>(value);
  const [isPending, startTransition] = useTransition();

  function handleStatusChange(next: string | null) {
    if (next === null || next === status) return;
    const previous = status;
    const statusValue = next as LeadStatus;
    setStatus(statusValue);
    startTransition(async () => {
      try {
        const result = await updateLeadStatus({ id: leadId, status: statusValue });
        if (result.error) {
          setStatus(previous);
          toast.error(result.error);
          return;
        }
        toast.success(`Status updated to ${leadStatusStyle[statusValue].label}`);
      } catch {
        setStatus(previous);
        toast.error("Something went wrong. Please try again.");
      }
    });
  }

  return (
    <Select
      value={status}
      items={statusItems}
      disabled={isPending}
      onValueChange={handleStatusChange}
    >
      <SelectTrigger className="w-36" aria-label={`Status for ${name}`}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {statusItems.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
