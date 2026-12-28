import { cn } from "@/lib/utils";
import type { CaseCard } from "../types";

export default function CaseCardItem({
  card,
  cardClass,
}: {
  card: CaseCard;
  cardClass: string;
}) {
  return (
    <article className={cn("rounded-panel p-3 shadow-card", cardClass)}>
      <p className="text-mini font-bold text-ink">{card.reference}</p>
      <p className="mt-2 text-mini leading-tight text-ink">{card.subject}</p>

      <div className="mt-3 flex items-center gap-2">
        <span className="grid h-[19px] w-[19px] shrink-0 place-items-center rounded-full bg-brand text-[8px] text-white">
          {card.agent.initials}
        </span>
        <span className="truncate text-[8px] font-bold text-ink-soft">{card.agent.name}</span>
      </div>
    </article>
  );
}
