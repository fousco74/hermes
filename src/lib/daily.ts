import type { ChartPoint } from "@/components/ui/chart";

const DAY_LABEL = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short" });

/**
 * Compte des éléments datés par jour et par série, sur les `days` derniers jours (aujourd'hui compris).
 * Les jours sans activité restent présents à zéro.
 */
export function countPerDay<T extends { createdAt: string }>(items: T[], days: number, keys: string[], keyOf: (item: T) => string): ChartPoint[] {
  const today = new Date();
  const points = new Map<string, ChartPoint>();
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
    points.set(date.toDateString(), { label: DAY_LABEL.format(date), ...Object.fromEntries(keys.map((k) => [k, 0])) });
  }
  for (const item of items) {
    const point = points.get(new Date(item.createdAt).toDateString());
    const key = keyOf(item);
    if (point) point[key] = Number(point[key] ?? 0) + 1;
  }
  return [...points.values()];
}
