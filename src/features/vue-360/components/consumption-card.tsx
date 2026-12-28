import { Donut, serieBg } from "@/components/ui/donut";
import { cn } from "@/lib/utils";
import { formatFcfa } from "@/lib/format";
import { ClockIcon } from "@/components/icons";
import { MoreButton } from "@/components/ui/text-link";
import type { ConsumptionSlice } from "../types";

export default function ConsumptionCard({
  slices,
  onMore,
}: {
  slices: ConsumptionSlice[];
  onMore?: () => void;
}) {
  const total = slices.reduce((sum, slice) => sum + slice.amount, 0);

  return (
    <section className="rounded-panel bg-card p-5 shadow-card">
      <div className="flex items-center justify-between">
        <h2 className="text-caption font-bold text-ink">Consommation du mois</h2>
        {onMore ? <MoreButton onClick={onMore}>Voir détails</MoreButton> : null}
      </div>
      <p className="mt-1 text-xs text-muted-soft">Mobile - En FCFA</p>
      <p className="mt-3 text-xl font-bold text-ink">{formatFcfa(total)}</p>

      <div className="mt-4 flex items-center gap-6">
        <Donut slices={slices} />
        <ul className="space-y-3">
          {slices.map((slice, i) => (
            <li key={slice.id} className="flex items-center gap-2 text-xs text-muted-soft">
              <span
                className={cn("size-3", serieBg(i))}
              />
              {slice.label} {formatFcfa(slice.amount)}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-5 flex items-center gap-2 rounded-chip bg-info-tint px-3 py-2 text-xs text-info">
        <ClockIcon className="h-4 w-4" />
        Période : 01.04.2026 au 01.05.2026
      </div>
    </section>
  );
}
