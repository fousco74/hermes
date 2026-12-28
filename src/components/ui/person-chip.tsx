import { PlusSmallIcon } from "@/components/icons";
import { cn } from "@/lib/utils";

export type DotStatus = "online" | "offline" | "alert";

const DOTS: Record<DotStatus, string> = {
  online: "bg-online ring-[0.5px] ring-success shadow-[0_0_4px_0_var(--color-online)]",
  offline: "bg-offline ring-[0.5px] ring-offline-ring shadow-[inset_0_1px_1px_0_rgb(0_0_0/0.15)]",
  alert: "bg-danger shadow-[0_0_4px_0_var(--color-danger)]",
};

const DOT_LABELS: Record<DotStatus, string> = {
  online: "En ligne",
  offline: "Hors ligne",
  alert: "À traiter",
};

/** Pastille d'état : présence (en ligne / hors ligne) ou élément à traiter (rouge). */
export function StatusDot({ status, className }: { status: DotStatus; className?: string }) {
  return (
    <span
      role="img"
      aria-label={DOT_LABELS[status]}
      className={cn("inline-block size-1.5 shrink-0 rounded-full", DOTS[status], className)}
    />
  );
}

/** Puce nominative avec indicateur de présence (intervenants, membres d'une corbeille). */
export function PersonChip({
  name,
  online,
  className,
}: {
  name: string;
  online: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center gap-0.75 whitespace-nowrap rounded-pill border border-muted-soft px-2 text-xs text-muted-soft",
        className,
      )}
    >
      <StatusDot status={online ? "online" : "offline"} />
      {name}
    </span>
  );
}

/** « + 3 autres » à la suite d'une liste de puces. */
export function MoreChip({ count, className }: { count: number; className?: string }) {
  if (count <= 0) return null;
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center gap-0.75 whitespace-nowrap px-2 text-xs text-muted-soft",
        className,
      )}
    >
      <PlusSmallIcon className="size-3" />
      {count} {count > 1 ? "autres" : "autre"}
    </span>
  );
}

export interface ChipPerson {
  name: string;
  online: boolean;
}

/** Liste de puces avec « + N autres » pour les personnes non affichées. */
export function PeopleChips({
  people,
  extra = 0,
  className,
}: {
  people: ChipPerson[];
  extra?: number;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap items-center gap-x-0.75 gap-y-1.25", className)}>
      {people.map((p) => (
        <PersonChip key={p.name} name={p.name} online={p.online} />
      ))}
      <MoreChip count={extra} />
    </div>
  );
}
