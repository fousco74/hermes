import { cn } from "@/lib/utils";

/** Chiffre clé sur une carte « verre » dépoli, posée sur le panneau dégradé (192 × 131 px). */
export function GlassStat({
  value,
  label,
  className,
}: {
  value: string;
  label: string;
  className?: string;
}) {
  return (
    <div className={cn("relative h-32.75 min-w-0 rounded-panel", className)}>
      <div
        aria-hidden="true"
        className="absolute inset-0 rounded-panel border-2 border-white bg-glass opacity-50 shadow-glass backdrop-blur-glass"
      />
      {/* Positions de la maquette : chiffre à 25 px du haut, libellé à 76 px. */}
      <p className="absolute left-5.25 top-6.25 text-metric font-bold tabular-nums text-ink">{value}</p>
      <p className="absolute left-5.25 right-3 top-19 text-sm leading-4 text-ink">{label}</p>
    </div>
  );
}
