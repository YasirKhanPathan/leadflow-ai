import { Zap } from "lucide-react";
import { cn } from "@/lib/utils";

export function BrandLogo({
  size = "md",
  className,
}: {
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const box =
    size === "lg" ? "h-10 w-10 rounded-xl" : size === "sm" ? "h-7 w-7 rounded-lg" : "h-8 w-8 rounded-lg";
  const icon =
    size === "lg" ? "h-5 w-5" : size === "sm" ? "h-4 w-4" : "h-4.5 w-4.5";

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center bg-primary text-primary-foreground shadow-sm",
        box,
        className,
      )}
    >
      <Zap className={icon} strokeWidth={2.5} />
    </span>
  );
}
