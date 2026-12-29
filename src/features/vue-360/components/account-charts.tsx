"use client";

import { LineTrend, StackedColumns, type ChartPoint, type ChartSeries } from "@/components/ui/chart";
import { formatFcfa } from "@/lib/format";
import { CONSUMPTION_TREND, type AccountSheet } from "../account-data";

// Mêmes couleurs que l'anneau « Consommation du mois ».
const CONSUMPTION_SERIES: ChartSeries[] = [
  { key: "internet", label: "Internet", color: "var(--color-serie-1)" },
  { key: "autres", label: "Autres", color: "var(--color-serie-3)" },
  { key: "appels", label: "Appels", color: "var(--color-serie-2)" },
];
const BALANCE_SERIES: ChartSeries[] = [{ key: "balance", label: "Solde", color: "var(--color-chart-1)" }];

const compact = (value: number) => (Math.abs(value) >= 1000 ? `${(value / 1000).toLocaleString("fr-FR")} k` : String(value));

export function ConsumptionTrend() {
  return (
    <StackedColumns
      title="Consommation des six derniers mois"
      subtitle="En FCFA (données de test)"
      points={CONSUMPTION_TREND}
      series={CONSUMPTION_SERIES}
      format={formatFcfa}
      axisFormat={compact}
      xLabel="Mois"
    />
  );
}

export function BalanceTrend({ sheet }: { sheet: AccountSheet }) {
  const points: ChartPoint[] = sheet.trend.map(([label, balance]) => ({ label, balance }));
  return (
    <LineTrend
      title={sheet.trendTitle}
      subtitle="En FCFA (données de test)"
      points={points}
      series={BALANCE_SERIES}
      format={formatFcfa}
      axisFormat={compact}
      xLabel="Mois"
    />
  );
}
