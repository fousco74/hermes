"use client";

import { StackedColumns, type ChartPoint, type ChartSeries } from "@/components/ui/chart";

const SERIES: ChartSeries[] = [
  { key: "handled", label: "Pris en charge", color: "var(--color-chart-2)" },
  { key: "abandoned", label: "Abandonnés", color: "var(--color-chart-1)" },
];

/** Données de test : journée type, en attendant l'historique de la file. */
const POINTS: ChartPoint[] = [
  [8, 14, 1], [9, 31, 3], [10, 42, 6], [11, 38, 5], [12, 21, 2], [13, 18, 1],
  [14, 27, 2], [15, 35, 4], [16, 33, 3], [17, 24, 2], [18, 15, 1], [19, 8, 0],
].map(([hour, handled, abandoned]) => ({ label: `${hour}h`, handled, abandoned }));

/** Affluence d'une journée type, pour anticiper les pics. */
export default function HourlyLoad() {
  return <StackedColumns title="Affluence d'une journée type" subtitle="Clients par heure (données de test)" points={POINTS} series={SERIES} xLabel="Heure" />;
}
