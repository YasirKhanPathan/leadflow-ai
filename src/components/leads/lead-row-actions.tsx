"use client";

import { useState } from "react";
import {
  EyeIcon,
  MoreHorizontalIcon,
  PencilIcon,
  SparklesIcon,
  TrashIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLinkItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DeleteLeadButton } from "@/components/leads/delete-lead-button";
import { LeadFormDialog } from "@/components/leads/lead-form-dialog";
import type { LeadRow } from "@/components/leads/types";

export function LeadRowActions({ row }: { row: LeadRow }) {
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label={`Actions for ${row.name}`}
            />
          }
        >
          <MoreHorizontalIcon />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-40">
          <DropdownMenuLinkItem href={`/leads/${row.id}`} closeOnClick>
            <EyeIcon />
            View
          </DropdownMenuLinkItem>
          <DropdownMenuLinkItem href={`/leads/${row.id}?tab=ai`} closeOnClick>
            <SparklesIcon />
            Run AI
          </DropdownMenuLinkItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => setEditOpen(true)}>
            <PencilIcon />
            Edit
          </DropdownMenuItem>
          <DropdownMenuItem
            variant="destructive"
            onClick={() => setDeleteOpen(true)}
          >
            <TrashIcon />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <LeadFormDialog
        lead={row}
        open={editOpen}
        onOpenChange={setEditOpen}
        hideTrigger
      />
      <DeleteLeadButton
        id={row.id}
        name={row.name}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        hideTrigger
      />
    </>
  );
}
