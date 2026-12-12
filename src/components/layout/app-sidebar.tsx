"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BellRing,
  KanbanSquare,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  Users,
  type LucideIcon,
} from "lucide-react";
import { BrandLogo } from "@/components/brand";
import { CommandPalette } from "@/components/command-palette";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { logout } from "@/lib/actions/auth";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useState } from "react";

type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  badge?: number;
};

export function AppSidebar({
  userEmail,
  attention,
}: {
  userEmail: string;
  attention: number;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  const paletteHint =
    typeof navigator !== "undefined" &&
    /Mac|iPhone|iPad/i.test(navigator.platform ?? "")
      ? "⌘K"
      : "Ctrl K";

  const navItems: NavItem[] = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/leads", label: "Leads", icon: Users },
    { href: "/pipeline", label: "Pipeline", icon: KanbanSquare },
    { href: "/follow-ups", label: "Follow-ups", icon: BellRing, badge: attention },
  ];

  const initials =
    userEmail
      .split("@")[0]
      .split(/[._-]/)
      .map((part) => part.charAt(0).toUpperCase())
      .slice(0, 2)
      .join("") || "U";

  function renderNav(onNavigate?: () => void) {
    return (
      <nav className="flex flex-col gap-1">
        {navItems.map((item) => {
          const active =
            pathname === item.href ||
            (item.href !== "/dashboard" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground",
              )}
            >
              <item.icon className="h-4 w-4 shrink-0" />
              <span className="flex-1">{item.label}</span>
              {item.badge ? (
                <Badge variant="destructive" className="h-5 min-w-5 px-1.5">
                  {item.badge}
                </Badge>
              ) : null}
            </Link>
          );
        })}
      </nav>
    );
  }

  return (
    <>
      {/* Mobile top bar */}
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/60 md:hidden">
        <Link
          href="/dashboard"
          className="flex items-center gap-2 text-sm font-semibold tracking-tight"
        >
          <BrandLogo size="sm" />
          LeadFlow AI
        </Link>
        <Button
          variant="ghost"
          size="icon"
          className="h-9 w-9"
          aria-label="Open search"
          onClick={() => setPaletteOpen(true)}
        >
          <Search className="h-5 w-5" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-9 w-9"
          aria-label="Open menu"
          onClick={() => setMobileOpen(true)}
        >
          <Menu className="h-5 w-5" />
        </Button>
      </header>

      {/* Mobile sheet nav */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-72">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2">
              <BrandLogo size="sm" />
              <span className="text-sm font-semibold">LeadFlow AI</span>
            </SheetTitle>
          </SheetHeader>
          <div className="mt-6 flex flex-col gap-4">
            {renderNav(() => setMobileOpen(false))}
            <MobileUserBlock userEmail={userEmail} initials={initials} />
          </div>
        </SheetContent>
      </Sheet>

      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r bg-sidebar md:flex">
        <Link
          href="/dashboard"
          className="flex h-16 items-center gap-2.5 border-b border-sidebar-border px-5"
        >
          <BrandLogo />
          <span className="text-sm font-semibold tracking-tight text-sidebar-foreground">
            LeadFlow AI
          </span>
        </Link>
        <div className="flex-1 overflow-y-auto p-3">
          <Button
            variant="ghost"
            className="mb-1 h-9 w-full justify-between border border-sidebar-border px-3 text-sm font-normal text-muted-foreground hover:bg-accent hover:text-foreground"
            onClick={() => setPaletteOpen(true)}
          >
            <span className="flex items-center gap-2">
              <Search className="h-4 w-4" />
              Search
            </span>
            <kbd
              suppressHydrationWarning
              className="rounded border border-sidebar-border bg-background px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground"
            >
              {paletteHint}
            </kbd>
          </Button>
          {renderNav()}
        </div>
        <div className="border-t border-sidebar-border p-3">
          <div className="flex items-center gap-3 px-1">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
              {initials}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-sidebar-foreground">
                {userEmail}
              </p>
              <div className="mt-0.5 flex items-center gap-1">
                <ThemeToggle />
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-muted-foreground hover:bg-accent hover:text-foreground"
                  aria-label="Log out"
                  onClick={() => logout()}
                >
                  <LogOut className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </aside>

      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
    </>
  );
}

function MobileUserBlock({
  userEmail,
  initials,
}: {
  userEmail: string;
  initials: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-lg border p-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
        {initials}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-medium">{userEmail}</p>
      </div>
      <ThemeToggle />
      <Button
        variant="ghost"
        size="icon"
        className="h-8 w-8 text-muted-foreground hover:bg-accent hover:text-foreground"
        aria-label="Log out"
        onClick={() => logout()}
      >
        <LogOut className="h-4 w-4" />
      </Button>
    </div>
  );
}
