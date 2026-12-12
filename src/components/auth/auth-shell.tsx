import type { ReactNode } from "react";
import { Bot, KanbanSquare, Send } from "lucide-react";
import { BrandLogo } from "@/components/brand";
import { cn } from "@/lib/utils";

const FEATURES = [
  { icon: Bot, text: "AI extracts structured leads from inbound emails" },
  { icon: Send, text: "Draft and send replies with one click" },
  { icon: KanbanSquare, text: "Visual pipeline with smart follow-ups" },
];

export function AuthShell({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <main
      className={cn(
        "flex min-h-screen flex-col bg-background md:flex-row",
        className,
      )}
    >
      {/* Brand panel */}
      <section className="flex flex-col justify-between gap-10 bg-primary p-8 text-primary-foreground md:w-[45%] md:p-12">
        <div>
          <div className="flex items-center gap-3">
            <BrandLogo size="lg" className="bg-primary-foreground/15 text-primary-foreground" />
            <span className="text-lg font-semibold tracking-tight">
              LeadFlow AI
            </span>
          </div>
          <p className="mt-3 text-sm text-primary-foreground/80 md:hidden">
            Turn inbound inquiries into a clean pipeline.
          </p>
        </div>

        <div className="hidden md:block">
          <h1 className="text-3xl font-bold leading-tight tracking-tight">
            Turn inbound inquiries into a clean pipeline.
          </h1>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-primary-foreground/80">
            LeadFlow AI helps small agencies capture every lead, draft the
            right reply, and never miss a follow-up.
          </p>
          <ul className="mt-8 flex flex-col gap-4">
            {FEATURES.map((feature) => (
              <li key={feature.text} className="flex items-center gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary-foreground/15">
                  <feature.icon className="h-4 w-4" />
                </span>
                <span className="text-sm text-primary-foreground/90">
                  {feature.text}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <p className="hidden text-xs text-primary-foreground/60 md:block">
          © 2026 LeadFlow AI
        </p>
      </section>

      {/* Form panel */}
      <section className="flex flex-1 items-center justify-center p-6 md:p-12">
        <div className="w-full max-w-md">{children}</div>
      </section>
    </main>
  );
}
