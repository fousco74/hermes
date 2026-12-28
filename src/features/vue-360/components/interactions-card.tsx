import { cn } from "@/lib/utils";
import { ChatFillIcon, PhoneSolidIcon, TownHallIcon } from "@/components/icons";
import { MoreButton } from "@/components/ui/text-link";
import type { Interaction, InteractionChannel } from "../types";

const CHANNEL_STYLES: Record<
  InteractionChannel,
  { bg: string; color: string; icon: typeof PhoneSolidIcon }
> = {
  "appel-entrant": { bg: "bg-info-tint", color: "text-info", icon: PhoneSolidIcon },
  "appel-sortant": { bg: "bg-info-tint", color: "text-info", icon: PhoneSolidIcon },
  agence: { bg: "bg-warning-tint", color: "text-brand", icon: TownHallIcon },
  chat: { bg: "bg-info-tint", color: "text-info", icon: ChatFillIcon },
};

export function InteractionRow({ interaction }: { interaction: Interaction }) {
  const style = CHANNEL_STYLES[interaction.channel];
  const Icon = style.icon;

  return (
    <article className="relative flex items-center gap-3 before:absolute before:left-4 before:top-8 before:h-4 before:w-px before:bg-line last:before:hidden">
      <span className={cn("grid h-8 w-8 shrink-0 place-items-center rounded-full", style.bg)}>
        <Icon className={cn("h-5 w-5", style.color)} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-mini font-bold text-ink">{interaction.title}</p>
        <p className="text-mini text-muted-soft">{interaction.subtitle}</p>
      </div>
      <div className="shrink-0 text-right text-mini leading-tight text-muted-soft">
        <p>{interaction.date}</p>
        <p>{interaction.time}</p>
      </div>
    </article>
  );
}

export default function InteractionsCard({
  interactions,
  onMore,
  title = "Interactions récentes",
}: {
  interactions: Interaction[];
  onMore?: () => void;
  title?: string;
}) {
  return (
    <section className="rounded-panel bg-card p-5 shadow-card">
      <div className="flex items-center justify-between">
        <h2 className="text-caption font-bold text-ink">{title}</h2>
        {onMore ? <MoreButton onClick={onMore}>Voir tout</MoreButton> : null}
      </div>

      <div className="mt-4 flex flex-col gap-4">
        {interactions.map((interaction) => (
          <InteractionRow key={interaction.id} interaction={interaction} />
        ))}
      </div>
    </section>
  );
}
