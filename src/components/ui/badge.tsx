import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type BadgeTone = "info" | "success" | "warning" | "danger" | "brand" | "neutral";

const TONES: Record<BadgeTone, string> = {
  info: "bg-info-soft text-info",
  success: "bg-success-soft text-success-strong",
  warning: "bg-warning-soft text-warning",
  danger: "bg-danger-soft text-danger",
  brand: "bg-brand-soft text-brand",
  neutral: "bg-subtle/30 text-muted",
};

/** Badge de statut (« En cours », « Terminé »…). */
export function StatusBadge({
  tone,
  children,
  className,
}: {
  tone: BadgeTone;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex h-5.5 shrink-0 items-center whitespace-nowrap rounded-chip px-2 text-xs",
        TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
