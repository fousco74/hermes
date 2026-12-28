import type { ComponentProps, ComponentType, SVGProps } from "react";
import { cn } from "@/lib/utils";

/** Tuile d'action rapide : icône et libellé orange sur carte blanche. */
export function ActionTile({
  label,
  icon: Icon,
  className,
  ...props
}: ComponentProps<"button"> & { label: string; icon: ComponentType<SVGProps<SVGSVGElement>> }) {
  return (
    <button
      type="button"
      className={cn(
        "flex h-22.5 min-w-0 flex-col items-center justify-center gap-1.5 rounded-panel bg-card px-1 text-center text-xs text-brand shadow-tile transition-colors hover:bg-brand-soft",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:opacity-50",
        className,
      )}
      {...props}
    >
      <Icon className="size-7" />
      {label}
    </button>
  );
}
