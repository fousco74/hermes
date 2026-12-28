import { cn } from "@/lib/utils";

export type GaugeTone = "ok" | "sla" | "warn" | "late" | "critical" | "brand" | "info" | "neutral";

const TONES: Record<GaugeTone, string> = {
  ok: "bg-gauge-ok",
  sla: "bg-gauge-sla",
  warn: "bg-gauge-warn",
  late: "bg-gauge-late",
  critical: "bg-gauge-critical",
  brand: "bg-brand",
  info: "bg-info-bright",
  neutral: "bg-subtle",
};

/** Jauge horizontale (temps d'attente, SLA). `value` en pourcentage. */
export function Gauge({
  value,
  tone,
  label,
  className = "h-1.25 w-10.75",
}: {
  value: number;
  tone: GaugeTone;
  label: string;
  className?: string;
}) {
  const percent = Math.min(100, Math.max(0, Math.round(value)));
  return (
    <span
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      className={cn("block overflow-hidden rounded-chip bg-track", className)}
    >
      <span className={cn("block h-full rounded-chip", TONES[tone])} style={{ width: `${percent}%` }} />
    </span>
  );
}
