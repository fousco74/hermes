import { FlagIcon } from "@/components/icons";
import { cn } from "@/lib/utils";

export type Priority = "normale" | "moyenne" | "elevee";

export const PRIORITY_ORDER: Priority[] = ["normale", "moyenne", "elevee"];

export const PRIORITY_META: Record<Priority, { label: string; textClass: string }> = {
  normale: { label: "Normale", textClass: "text-success" },
  moyenne: { label: "Moyenne", textClass: "text-info" },
  elevee: { label: "Élevée", textClass: "text-danger" },
};

/** Drapeau seul, coloré selon la priorité. */
export function PriorityFlag({ priority, className }: { priority: Priority; className?: string }) {
  return (
    <FlagIcon
      role="img"
      aria-label={`Priorité ${PRIORITY_META[priority].label.toLowerCase()}`}
      aria-hidden={undefined}
      className={cn("size-4 shrink-0", PRIORITY_META[priority].textClass, className)}
    />
  );
}

/** Étiquette de priorité (drapeau + libellé) utilisée dans les tableaux. */
export function PriorityTag({ priority, className }: { priority: Priority; className?: string }) {
  const meta = PRIORITY_META[priority];
  return (
    <span
      className={cn(
        "inline-flex h-6 min-w-24.5 items-center justify-center gap-1.25 rounded-chip bg-surface px-2 text-sm",
        meta.textClass,
        className,
      )}
    >
      <FlagIcon className="size-4 shrink-0" />
      {meta.label}
    </span>
  );
}
