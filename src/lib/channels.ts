import { ChatFillIcon, PhoneOutlineIcon, PhoneSolidIcon, TownHallIcon } from "@/components/icons";
import type { ChartSeries } from "@/components/ui/chart";
import type { InteractionChannelDTO } from "@/types/api";

export const CHANNEL_ORDER: InteractionChannelDTO[] = ["appel-entrant", "appel-sortant", "chat", "agence"];

export const CHANNEL_META: Record<
  InteractionChannelDTO,
  { label: string; plural: string; icon: typeof ChatFillIcon; className: string; color: string }
> = {
  "appel-entrant": { label: "Appel entrant", plural: "Appels entrants", icon: PhoneOutlineIcon, className: "bg-info-tint text-info", color: "var(--color-chart-1)" },
  "appel-sortant": { label: "Appel sortant", plural: "Appels sortants", icon: PhoneSolidIcon, className: "bg-success-tint text-success", color: "var(--color-chart-2)" },
  chat: { label: "Chat", plural: "Chats", icon: ChatFillIcon, className: "bg-accent-pink-soft text-accent-pink", color: "var(--color-chart-3)" },
  agence: { label: "Agence", plural: "Visites en agence", icon: TownHallIcon, className: "bg-brand-soft text-brand", color: "var(--color-chart-4)" },
};

/** Séries de graphique, une par canal, toujours dans le même ordre et avec la même couleur. */
export const CHANNEL_SERIES: ChartSeries[] = CHANNEL_ORDER.map((channel) => ({
  key: channel,
  label: CHANNEL_META[channel].plural,
  color: CHANNEL_META[channel].color,
}));
