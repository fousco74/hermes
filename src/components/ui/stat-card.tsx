import type { ComponentType, ReactNode, SVGProps } from "react";
import { cn } from "@/lib/utils";

export type StatTone = "brand" | "pink" | "info" | "danger" | "success";

const ICON_TONES: Record<StatTone, string> = {
  brand: "bg-brand-soft text-brand",
  pink: "bg-accent-pink-soft text-accent-pink",
  info: "bg-info-tint text-info",
  danger: "bg-danger-soft text-danger",
  success: "bg-success-tint text-success-strong",
};

export type DeltaTone = "brand" | "success" | "danger" | "info" | "neutral";

const DELTA_TONES: Record<DeltaTone, string> = {
  brand: "text-brand",
  success: "text-success",
  danger: "text-danger",
  info: "text-info-bright",
  neutral: "text-muted-soft",
};

/** Carte de statistique : pastille d'icône, valeur en gras, unité et évolution. */
export function StatCard({
  label,
  value,
  unit,
  delta,
  deltaTone = "brand",
  icon: Icon,
  tone,
  size = "lg",
  className,
}: {
  label: string;
  value: ReactNode;
  unit?: string;
  delta?: string;
  deltaTone?: DeltaTone;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  tone: StatTone;
  /** lg = 40 px (rangée de cartes) ; md = 32 px (panneau orange de l'accueil). */
  size?: "lg" | "md";
  className?: string;
}) {
  return (
    <article
      className={cn(
        "@container flex min-w-0 flex-col items-center justify-center rounded-panel bg-card px-2 py-4 shadow-card",
        className,
      )}
    >
      <p className={cn("text-center font-bold text-ink", size === "lg" ? "text-caption 2xl:tracking-tight" : "text-xs")}>{label}</p>
      <div className={cn("flex max-w-full items-center @max-[9.5rem]:flex-col @max-[9.5rem]:gap-1.5 @max-[9.5rem]:text-center", size === "lg" ? "mt-3 gap-2" : "mt-1 gap-2.5")}>
        <span className={cn("grid size-11.25 shrink-0 place-items-center rounded-full @max-[11rem]:size-9", ICON_TONES[tone])}>
          <Icon className="size-6.25 @max-[11rem]:size-5" />
        </span>
        <div className="min-w-0">
          <p className="flex items-baseline gap-1 whitespace-nowrap @max-[9.5rem]:justify-center text-ink">
            <span className={cn("font-bold tabular-nums", size === "lg" ? "text-metric @max-[11rem]:text-display" : "text-display")}>{value}</span>
            {unit ? <span className={size === "lg" ? "text-sm @max-[11rem]:text-xs" : "text-xs"}>{unit}</span> : null}
          </p>
          {delta ? (
            <p className={cn("mt-1 whitespace-nowrap", size === "lg" ? "text-sm @max-[11rem]:text-xs" : "text-caption @max-[11rem]:text-xs", DELTA_TONES[deltaTone])}>
              {delta}
            </p>
          ) : null}
        </div>
      </div>
    </article>
  );
}
