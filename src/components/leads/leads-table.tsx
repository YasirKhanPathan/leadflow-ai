"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowDownIcon, ArrowUpIcon, ArrowUpDownIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { LeadRowActions } from "@/components/leads/lead-row-actions";
import type { LeadRow } from "@/components/leads/types";
import { cn } from "@/lib/utils";
import { leadSourceLabel, leadStatusStyle, priorityStyle } from "@/lib/labels";
import type {
  LeadSortDirection,
  LeadSortField,
} from "@/lib/validations/lead";

function Dash() {
  return <span className="text-muted-foreground">—</span>;
}

type SortableHeadProps = {
  label: string;
  field: LeadSortField;
  sort: LeadSortField;
  order: LeadSortDirection;
  onSort: (field: LeadSortField) => void;
  className?: string;
};

function SortableHead({
  label,
  field,
  sort,
  order,
  onSort,
  className,
}: SortableHeadProps) {
  const active = sort === field;
  const Indicator = active
    ? order === "asc"
      ? ArrowUpIcon
      : ArrowDownIcon
    : ArrowUpDownIcon;

  return (
    <button
      type="button"
      onClick={() => onSort(field)}
      aria-label={`Sort by ${label.toLowerCase()}`}
      className={cn(
        "group/head inline-flex items-center gap-1 rounded-sm text-left text-xs font-medium tracking-wide text-muted-foreground uppercase transition-colors hover:text-foreground",
        active && "text-foreground",
        className,
      )}
    >
      {label}
      <Indicator
        className={cn(
          "size-3.5",
          active ? "opacity-100" : "opacity-0 group-hover/head:opacity-60",
        )}
      />
    </button>
  );
}

export function LeadsTable({
  rows,
  sort,
  order,
}: {
  rows: LeadRow[];
  sort: LeadSortField;
  order: LeadSortDirection;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function handleSort(field: LeadSortField) {
    const nextOrder: LeadSortDirection =
      sort === field && order === "desc" ? "asc" : "desc";
    const params = new URLSearchParams(searchParams.toString());
    if (field === "createdAt" && nextOrder === "desc") {
      params.delete("sort");
      params.delete("order");
    } else {
      params.set("sort", field);
      params.set("order", nextOrder);
    }
    params.delete("page");
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  }

  const head = (label: string, field: LeadSortField, className?: string) => (
    <SortableHead
      label={label}
      field={field}
      sort={sort}
      order={order}
      onSort={handleSort}
      className={className}
    />
  );

  return (
    <div className="overflow-x-auto rounded-xl border bg-background">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{head("Name", "name")}</TableHead>
            <TableHead>Company</TableHead>
            <TableHead className="hidden md:table-cell">Service</TableHead>
            <TableHead>{head("Budget", "budget")}</TableHead>
            <TableHead className="hidden md:table-cell">Source</TableHead>
            <TableHead>{head("Status", "status")}</TableHead>
            <TableHead>{head("Priority", "priority")}</TableHead>
            <TableHead>{head("Created", "createdAt")}</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => {
            const status = leadStatusStyle[row.status];
            const priority = priorityStyle[row.priority];
            return (
              <TableRow key={row.id}>
                <TableCell className="font-medium">
                  <Link
                    href={`/leads/${row.id}`}
                    className="hover:underline"
                  >
                    {row.name}
                  </Link>
                </TableCell>
                <TableCell>{row.company ?? <Dash />}</TableCell>
                <TableCell className="hidden md:table-cell">
                  {row.serviceNeeded ?? <Dash />}
                </TableCell>
                <TableCell className="whitespace-nowrap tabular-nums">
                  {row.budgetLabel ?? <Dash />}
                </TableCell>
                <TableCell className="hidden md:table-cell">
                  {leadSourceLabel[row.source]}
                </TableCell>
                <TableCell>
                  <Badge variant={status.variant} className={status.className}>
                    {status.label}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge variant={priority.variant} className={priority.className}>
                    {priority.label}
                  </Badge>
                </TableCell>
                <TableCell className="whitespace-nowrap text-muted-foreground">
                  {row.createdAtLabel}
                </TableCell>
                <TableCell className="text-right">
                  <LeadRowActions row={row} />
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
