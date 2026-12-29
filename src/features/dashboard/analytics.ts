import type { ChartPoint } from "@/components/ui/chart";
import { CHANNEL_META, CHANNEL_ORDER } from "@/lib/channels";
import type { InteractionChannelDTO } from "@/types/api";
import { AGENTS, HOURS, REASONS, SALES_TARGET_PER_DAY, SLA_TARGET, hourShare, type DayStat } from "./data";

export type Period = 7 | 30 | 91;
export type ChannelFilter = "tous" | InteractionChannelDTO;

type Measure = Exclude<keyof DayStat, "age" | "date" | "channel">;

const sum = (rows: DayStat[], measure: Measure) => rows.reduce((total, r) => total + r[measure], 0);
const ratio = (rows: DayStat[], measure: Measure) => {
  const volume = sum(rows, "interactions");
  return volume ? sum(rows, measure) / volume : 0;
};

export const formatDuration = (seconds: number) =>
  `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
export const formatPercent = (value: number) => `${Math.round(value)} %`;

const SHORT_DATE = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short" });

/** Regroupe par jour, ou par tranche de 7 jours au-delà d'un mois. */
function bucketize(rows: DayStat[], period: Period): { label: string; rows: DayStat[] }[] {
  const size = period > 30 ? 7 : 1;
  const buckets = new Map<number, DayStat[]>();
  for (const r of rows) {
    const key = Math.floor(r.age / size);
    buckets.set(key, [...(buckets.get(key) ?? []), r]);
  }
  return [...buckets]
    .sort(([a], [b]) => b - a)
    .map(([, list]) => ({
      label: SHORT_DATE.format(list.reduce((first, r) => (r.date < first ? r.date : first), list[0].date)),
      rows: list,
    }));
}

export interface Kpi {
  id: string;
  label: string;
  value: string;
  delta: string;
  /** null : écart nul. */
  isGood: boolean | null;
  trend: number[];
}

export interface AgentRow {
  name: string;
  team: string;
  interactions: number;
  /** Durée moyenne de traitement, en secondes. */
  dmt: number;
  resolution: number;
  sla: number;
  satisfaction: number;
  sales: number;
}

export interface Alert {
  id: string;
  title: string;
  detail: string;
}

/** Calcule tous les blocs de l'analyse sur la même sélection (période et canal). */
export function analyze(history: DayStat[], period: Period, channel: ChannelFilter) {
  const scoped = channel === "tous" ? history : history.filter((r) => r.channel === channel);
  const rows = scoped.filter((r) => r.age < period);
  const previous = scoped.filter((r) => r.age >= period && r.age < period * 2);
  const buckets = bucketize(rows, period);
  const channels = channel === "tous" ? CHANNEL_ORDER : [channel];

  const kpi = (id: string, label: string, measure: (r: DayStat[]) => number, format: (v: number) => string, unit: "relatif" | "points", lowerIsBetter = false): Kpi => {
    const now = measure(rows);
    const before = measure(previous);
    const diff = Math.round(unit === "points" ? now - before : before ? ((now - before) / before) * 100 : 0);
    return {
      id,
      label,
      value: format(now),
      delta: `${diff > 0 ? "+" : ""}${diff} ${unit === "points" ? (Math.abs(diff) > 1 ? "pts" : "pt") : "%"}`,
      isGood: diff === 0 ? null : diff > 0 !== lowerIsBetter,
      trend: buckets.map((b) => measure(b.rows)),
    };
  };

  const count = (v: number) => Math.round(v).toLocaleString("fr-FR");
  const volume = sum(rows, "interactions");
  const averageHandle = ratio(rows, "handleSeconds");
  const rate = (measure: Measure) => (r: DayStat[]) => ratio(r, measure) * 100;

  const kpis: Kpi[] = [
    kpi("volume", "Interactions traitées", (r) => sum(r, "interactions"), count, "relatif"),
    kpi("dmt", "Durée moyenne de traitement", (r) => ratio(r, "handleSeconds"), formatDuration, "relatif", true),
    kpi("resolution", "Résolution au 1er contact", rate("firstContact"), formatPercent, "points"),
    kpi("sla", "SLA respecté", rate("slaMet"), formatPercent, "points"),
    kpi("satisfaction", "Clients satisfaits", rate("satisfied"), formatPercent, "points"),
    kpi("ventes", "Ventes réalisées", (r) => sum(r, "sales"), count, "relatif"),
  ];

  const volumePoints: ChartPoint[] = buckets.map((b) => {
    const point: ChartPoint = { label: b.label };
    for (const c of channels) point[c] = sum(b.rows.filter((r) => r.channel === c), "interactions");
    return point;
  });
  const casePoints: ChartPoint[] = buckets.map((b) => ({ label: b.label, opened: sum(b.rows, "casesOpened"), closed: sum(b.rows, "casesClosed") }));
  const slaPoints: ChartPoint[] = buckets.map((b) => ({ label: b.label, sla: Math.round(ratio(b.rows, "slaMet") * 1000) / 10 }));

  const known = REASONS.slice(0, -1).map((r) => ({ label: r.label, value: Math.round(volume * r.share) }));
  const reasons = [...known, { label: REASONS[REASONS.length - 1].label, value: volume - known.reduce((t, r) => t + r.value, 0) }];

  // Lundi en premier ; moyenne par heure sur les jours de la période.
  const heatmap = [1, 2, 3, 4, 5, 6, 0].map((day) => {
    const ofDay = rows.filter((r) => r.date.getDay() === day);
    const dayCount = new Set(ofDay.map((r) => r.age)).size || 1;
    const average = sum(ofDay, "interactions") / dayCount;
    return { day, values: HOURS.map((_, i) => Math.round(average * hourShare(i))) };
  });

  const targets = channels.map((c) => ({
    channel: c,
    label: CHANNEL_META[c].plural,
    done: sum(rows.filter((r) => r.channel === c), "sales"),
    target: SALES_TARGET_PER_DAY[c] * period,
  }));

  const percent = (value: number) => Math.min(100, Math.round(value * 1000) / 10);
  const agents: AgentRow[] = AGENTS.map((a) => ({
    name: a.name,
    team: a.team,
    interactions: Math.round(volume * a.share),
    dmt: Math.round(averageHandle * a.pace),
    resolution: percent(ratio(rows, "firstContact") * a.quality),
    sla: percent(ratio(rows, "slaMet") * a.quality),
    satisfaction: percent(ratio(rows, "satisfied") * a.quality),
    sales: Math.round(sum(rows, "sales") * a.share),
  }));

  const alerts: Alert[] = [
    ...channels.flatMap((c) => {
      const sla = ratio(rows.filter((r) => r.channel === c), "slaMet") * 100;
      return sla < SLA_TARGET
        ? [{ id: `sla-${c}`, title: `SLA sous l'objectif : ${CHANNEL_META[c].plural}`, detail: `${sla.toFixed(1).replace(".", ",")} % pour un objectif de ${SLA_TARGET} %` }]
        : [];
    }),
    ...agents
      .filter((a) => a.dmt > averageHandle * 1.2)
      .map((a) => ({ id: `dmt-${a.name}`, title: `Durée de traitement élevée : ${a.name}`, detail: `${formatDuration(a.dmt)} contre ${formatDuration(averageHandle)} en moyenne` })),
  ];

  return { kpis, volumePoints, casePoints, slaPoints, reasons, heatmap, targets, agents, alerts };
}
