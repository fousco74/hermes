export interface DonutSlice {
  id: string;
  amount: number;
}

const RADIUS = 45;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const STROKES = ["stroke-serie-1", "stroke-serie-2", "stroke-serie-3"];
const FILLS = ["bg-serie-1", "bg-serie-2", "bg-serie-3"];

/** Classe de fond de la n-ième série, pour la légende. */
export const serieBg = (index: number) => FILLS[index % FILLS.length];

/** Anneau de répartition ; la légende chiffrée est affichée à côté par l'appelant. */
export function Donut({ slices, className = "size-24" }: { slices: DonutSlice[]; className?: string }) {
  const total = slices.reduce((sum, s) => sum + s.amount, 0) || 1;
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className={`shrink-0 -rotate-90 ${className}`}>
      {slices.map((slice, i) => {
        const length = (slice.amount / total) * CIRCUMFERENCE;
        const before = slices.slice(0, i).reduce((sum, s) => sum + s.amount, 0);
        return (
          <circle
            key={slice.id}
            cx={50}
            cy={50}
            r={RADIUS}
            fill="none"
            className={STROKES[i % STROKES.length]}
            strokeWidth={7.5}
            strokeDasharray={`${length} ${CIRCUMFERENCE - length}`}
            strokeDashoffset={(-before / total) * CIRCUMFERENCE}
          />
        );
      })}
    </svg>
  );
}
