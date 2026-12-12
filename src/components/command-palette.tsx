"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BellRingIcon,
  KanbanSquareIcon,
  LayoutDashboardIcon,
  LoaderCircleIcon,
  LogOutIcon,
  MoonIcon,
  SearchIcon,
  SunIcon,
  UserPlusIcon,
  UsersIcon,
  type LucideIcon,
} from "lucide-react";
import { LeadFormDialog } from "@/components/leads/lead-form-dialog";
import { useThemeToggle } from "@/components/layout/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { logout } from "@/lib/actions/auth";
import { searchLeads, type LeadSearchResult } from "@/lib/actions/leads";
import { leadStatusStyle } from "@/lib/labels";
import { cn } from "cn";

type PaletteAction = {
  id: string;
  label: string;
  icon: LucideIcon;
  hint?: string;
  run: () => void;
};

type PaletteItem =
  | { kind: "action"; key: string; action: PaletteAction }
  | { kind: "lead"; key: string; lead: LeadSearchResult };

export function CommandPalette({
  open,
  onOpenChange,
}: {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  const [internalOpen, setInternalOpen] = useState(false);
  const [createLeadOpen, setCreateLeadOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [leads, setLeads] = useState<LeadSearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const requestRef = useRef(0);
  const router = useRouter();
  const { isDark, toggle } = useThemeToggle();
  const isOpen = open ?? internalOpen;

  const handleOpenChange = useCallback(
    (next: boolean) => {
      if (open === undefined) setInternalOpen(next);
      onOpenChange?.(next);
      if (!next) {
        setQuery("");
        setLeads([]);
        setSearching(false);
        setSearchError(null);
        setActiveIndex(0);
      }
    },
    [open, onOpenChange],
  );

  // Global hotkey: ⌘K / Ctrl+K
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        handleOpenChange(true);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleOpenChange]);

  // Debounced, org-scoped lead search
  const trimmed = query.trim();
  const showLeadsGroup = trimmed.length >= 2;
  useEffect(() => {
    const q = trimmed;
    if (q.length < 2) return;
    const timer = setTimeout(() => {
      const token = ++requestRef.current;
      setSearching(true);
      setSearchError(null);
      searchLeads({ q, limit: 10 })
        .then((results) => {
          if (requestRef.current === token) setLeads(results);
        })
        .catch(() => {
          if (requestRef.current !== token) return;
          setLeads([]);
          setSearchError("Couldn't search leads. Please try again.");
        })
        .finally(() => {
          if (requestRef.current === token) setSearching(false);
        });
    }, 200);
    return () => clearTimeout(timer);
  }, [trimmed]);

  const close = () => handleOpenChange(false);

  const actions: PaletteAction[] = [
    {
      id: "nav-dashboard",
      label: "Go to Dashboard",
      icon: LayoutDashboardIcon,
      run: () => router.push("/dashboard"),
    },
    {
      id: "nav-leads",
      label: "Go to Leads",
      icon: UsersIcon,
      run: () => router.push("/leads"),
    },
    {
      id: "nav-pipeline",
      label: "Go to Pipeline",
      icon: KanbanSquareIcon,
      run: () => router.push("/pipeline"),
    },
    {
      id: "nav-follow-ups",
      label: "Go to Follow-ups",
      icon: BellRingIcon,
      run: () => router.push("/follow-ups"),
    },
    {
      id: "new-lead",
      label: "New lead",
      hint: "Create",
      icon: UserPlusIcon,
      run: () => setCreateLeadOpen(true),
    },
    {
      id: "toggle-theme",
      label: isDark ? "Switch to light mode" : "Switch to dark mode",
      icon: isDark ? SunIcon : MoonIcon,
      run: toggle,
    },
    {
      id: "logout",
      label: "Log out",
      icon: LogOutIcon,
      run: () => logout(),
    },
  ];

  const q = trimmed.toLowerCase();
  const filteredActions =
    q.length > 0 ? actions.filter((action) => action.label.toLowerCase().includes(q)) : actions;

  const items: PaletteItem[] = [
    ...filteredActions.map(
      (action): PaletteItem => ({
        kind: "action",
        key: `action-${action.id}`,
        action,
      }),
    ),
    ...(showLeadsGroup
      ? leads.map(
          (lead): PaletteItem => ({
            kind: "lead",
            key: `lead-${lead.id}`,
            lead,
          }),
        )
      : []),
  ];

  const active = items.length > 0 ? Math.min(activeIndex, items.length - 1) : 0;

  function handleInputChange(event: React.ChangeEvent<HTMLInputElement>) {
    setQuery(event.target.value);
    setActiveIndex(0);
  }

  function runItem(item: PaletteItem) {
    if (item.kind === "lead") {
      close();
      router.push(`/leads/${item.lead.id}`);
      return;
    }
    item.action.run();
    close();
  }

  function handleInputKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) =>
        items.length > 0 ? Math.min(index + 1, items.length - 1) : 0,
      );
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => Math.max(index - 1, 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      const item = items[active];
      if (item) runItem(item);
    }
  }

  function renderItem(item: PaletteItem, index: number) {
    const isActive = index === active;
    if (item.kind === "action") {
      const Icon = item.action.icon;
      return (
        <button
          key={item.key}
          type="button"
          role="option"
          aria-selected={isActive}
          onClick={() => runItem(item)}
          onMouseEnter={() => setActiveIndex(index)}
          className={cn(
            "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors",
            isActive ? "bg-accent text-foreground" : "text-muted-foreground hover:bg-accent/50",
          )}
        >
          <Icon className="h-4 w-4 shrink-0" />
          <span className="flex-1 truncate">{item.action.label}</span>
          {item.action.hint ? (
            <span className="text-xs text-muted-foreground">{item.action.hint}</span>
          ) : null}
        </button>
      );
    }

    const status = leadStatusStyle[item.lead.status];
    return (
      <button
        key={item.key}
        type="button"
        role="option"
        aria-selected={isActive}
        onClick={() => runItem(item)}
        onMouseEnter={() => setActiveIndex(index)}
        className={cn(
          "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors",
          isActive ? "bg-accent text-foreground" : "text-muted-foreground hover:bg-accent/50",
        )}
      >
        <UsersIcon className="h-4 w-4 shrink-0" />
        <span className="min-w-0 flex-1">
          <span className="block truncate font-medium text-foreground">
            {item.lead.name}
          </span>
          <span className="block truncate text-xs">{item.lead.email}</span>
        </span>
        <Badge variant={status.variant} className={status.className}>
          {status.label}
        </Badge>
      </button>
    );
  }

  const shortcutHint =
    typeof navigator !== "undefined" && /Mac|iPhone|iPad/i.test(navigator.platform ?? "")
      ? "⌘K"
      : "Ctrl K";

  return (
    <>
      <Dialog open={isOpen} onOpenChange={handleOpenChange}>
        <DialogContent
          className="top-[15%] left-1/2 grid w-full max-w-lg gap-0 -translate-x-1/2 translate-y-0 rounded-xl p-0 sm:max-w-lg"
          showCloseButton={false}
        >
          <div className="flex items-center gap-3 border-b px-4 py-3">
            <SearchIcon className="h-4 w-4 shrink-0 text-muted-foreground" />
            <input
              autoFocus
              value={query}
              onChange={handleInputChange}
              onKeyDown={handleInputKeyDown}
              placeholder="Search leads or type a command…"
              aria-label="Search leads or commands"
              role="combobox"
              aria-expanded={items.length > 0}
              aria-controls="command-palette-listbox"
              aria-activedescendant={items.length > 0 ? items[active]?.key : undefined}
              className="h-9 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
            <kbd className="rounded border bg-muted px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">
              {shortcutHint}
            </kbd>
          </div>

          <div
            id="command-palette-listbox"
            role="listbox"
            aria-label="Results"
            className="max-h-[45vh] overflow-y-auto p-2"
          >
            {filteredActions.length > 0 ? (
              <div>
                <p className="px-3 py-1.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Actions
                </p>
                {filteredActions.map((action, index) =>
                  renderItem(
                    { kind: "action", key: `action-${action.id}`, action },
                    index,
                  ),
                )}
              </div>
            ) : null}

            {showLeadsGroup ? (
              <div>
                <p className="px-3 py-1.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Leads
                </p>
                {searching ? (
                  <div className="flex items-center gap-2 px-3 py-2 text-sm text-muted-foreground">
                    <LoaderCircleIcon className="h-4 w-4 animate-spin" />
                    Searching leads…
                  </div>
                ) : searchError ? (
                  <div className="px-3 py-2 text-sm text-destructive">{searchError}</div>
                ) : leads.length === 0 ? (
                  <div className="px-3 py-2 text-sm text-muted-foreground">
                    No leads match “{trimmed}”
                  </div>
                ) : (
                  leads.map((lead, index) =>
                    renderItem(
                      { kind: "lead", key: `lead-${lead.id}`, lead },
                      filteredActions.length + index,
                    ),
                  )
                )}
              </div>
            ) : null}

            {!showLeadsGroup && filteredActions.length === 0 ? (
              <div className="px-3 py-2 text-sm text-muted-foreground">
                No matching commands
              </div>
            ) : null}
          </div>

          <div className="flex items-center gap-4 border-t px-4 py-2 text-xs text-muted-foreground">
            <span>↑↓ Navigate</span>
            <span>Enter Select</span>
            <span>Esc Close</span>
            <span className="ml-auto">{shortcutHint} to toggle</span>
          </div>
        </DialogContent>
      </Dialog>

      {createLeadOpen ? (
        <LeadFormDialog open={createLeadOpen} onOpenChange={setCreateLeadOpen} hideTrigger />
      ) : null}
    </>
  );
}
