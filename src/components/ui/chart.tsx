"use client";

import { useState, type ReactNode } from "react";
import {
  Bar,
  BarChart,
  BarStack,
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card } from "@/components/ui/panel";
import { cn } from "@/lib/utils";

export interface ChartSeries {
  key: string;
  label: string;
  /** Couleur CSS, prise dans les tokens `--color-chart-*` ou `--color-serie-*`. */
  color: string;
}

/** Point d'un graphique : un libellé d'abscisse et une valeur par série. */
export type ChartPoint = { label: string } & Record<string, number | string>;

type Format = (value: number) => string;

const formatNumber: Format = (value) => value.toLocaleString("fr-FR");

function Legend({ series, shape }: { series: ChartSeries[]; shape: "rect" | "line" }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted">
      {series.map((s) => (
        <li key={s.key} className="flex items-center gap-1.5">
          <span aria-hidden="true" className={cn("rounded-sm", shape === "rect" ? "size-2.5" : "h-0.5 w-4")} style={{ background: s.color }} />
          {s.label}
        </li>
      ))}
    </ul>
  );
}

function ValuesTable({ series, points, format, xLabel }: { series: ChartSeries[]; points: ChartPoint[]; format: Format; xLabel: string }) {
  return (
    <div className="max-h-64 overflow-auto">
      <table className="w-full text-xs">
        <thead className="sticky top-0 bg-card text-left text-ink">
          <tr>
            <th className="py-2 pr-3">{xLabel}</th>
            {series.map((s) => (
              <th key={s.key} className="py-2 pl-3 text-right">{s.label}</th>
            ))}
          </tr>
        </thead>
        <tbody className="text-muted">
          {points.map((p) => (
            <tr key={p.label} className="border-t border-line">
              <th scope="row" className="whitespace-nowrap py-1.5 pr-3 text-left font-normal">{p.label}</th>
              {series.map((s) => (
                <td key={s.key} className="py-1.5 pl-3 text-right tabular-nums">{format(Number(p[s.key] ?? 0))}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Carte titrée d'un graphique, avec bascule vers les valeurs en tableau. */
export function ChartCard({
  title,
  subtitle,
  table,
  children,
  align = "center",
  className,
}: {
  title: string;
  subtitle?: string;
  /** Vue tableau du graphique (accessibilité, lecture des valeurs exactes). */
  table?: ReactNode;
  children: ReactNode;
  /** Position du contenu quand la carte est plus haute que lui. */
  align?: "center" | "start";
  className?: string;
}) {
  const [asTable, setAsTable] = useState(false);
  return (
    <Card aria-label={title} className={cn("flex min-w-0 flex-col p-4 sm:p-5", className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-sm font-bold text-ink">{title}</h2>
          {subtitle ? <p className="mt-0.5 text-xs text-muted-soft">{subtitle}</p> : null}
        </div>
        {table ? (
          <button
            type="button"
            aria-pressed={asTable}
            onClick={() => setAsTable((v) => !v)}
            className="shrink-0 rounded-chip px-2 py-1 text-xs text-brand shadow-card transition-colors hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-brand pointer-coarse:py-2.5"
          >
            {asTable ? "Graphique" : "Tableau"}
          </button>
        ) : null}
      </div>
      <div className={cn("mt-4 flex min-h-0 flex-1 flex-col", align === "center" && "justify-center")}>{asTable ? table : children}</div>
    </Card>
  );
}

const AXIS = { stroke: "var(--color-chart-grid)", tick: { fill: "var(--color-chart-axis)", fontSize: 11 }, tickLine: false } as const;
const MARGIN = { top: 8, right: 8, bottom: 0, left: 0 };

interface TooltipEntry {
  dataKey?: unknown;
  value?: unknown;
}

function ChartTooltip({
  active,
  label,
  payload,
  series,
  format,
  total,
}: {
  active?: boolean;
  label?: unknown;
  payload?: readonly TooltipEntry[];
  series: ChartSeries[];
  format: Format;
  total: boolean;
}) {
  if (!active || !payload?.length) return null;
  const valueOf = (key: string) => Number(payload.find((p) => p.dataKey === key)?.value ?? 0);
  return (
    <div className="rounded-field bg-card px-3 py-2 text-xs shadow-popover">
      <p className="text-muted-soft">{String(label ?? "")}</p>
      <ul className="mt-1 space-y-1">
        {series.map((s) => (
          <li key={s.key} className="flex items-center gap-2 text-muted">
            <span aria-hidden="true" className="h-0.5 w-3 rounded-sm" style={{ background: s.color }} />
            <span className="font-bold tabular-nums text-ink">{format(valueOf(s.key))}</span>
            {s.label}
          </li>
        ))}
        {total && series.length > 1 ? (
          <li className="border-t border-line pt-1 text-muted">
            <span className="font-bold tabular-nums text-ink">{format(series.reduce((sum, s) => sum + valueOf(s.key), 0))}</span> au total
          </li>
        ) : null}
      </ul>
    </div>
  );
}

interface SeriesChartProps {
  title: string;
  subtitle?: string;
  points: ChartPoint[];
  series: ChartSeries[];
  format?: Format;
  /** Format court des graduations, si `format` est trop long pour l'axe. */
  axisFormat?: Format;
  /** Nom de l'abscisse dans la vue tableau. */
  xLabel?: string;
  className?: string;
}

/** Colonnes empilées : évolution d'un volume et de sa composition. */
export function StackedColumns({ title, subtitle, points, series, format = formatNumber, axisFormat = format, xLabel = "Date", className }: SeriesChartProps) {
  return (
    <ChartCard title={title} subtitle={subtitle} className={className} table={<ValuesTable series={series} points={points} format={format} xLabel={xLabel} />}>
      {series.length > 1 ? <Legend series={series} shape="rect" /> : null}
      <div className="mt-3 h-60">
        <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 400, height: 240 }}>
          <BarChart data={points} margin={MARGIN} accessibilityLayer>
            <CartesianGrid vertical={false} stroke="var(--color-chart-grid)" />
            <XAxis dataKey="label" {...AXIS} minTickGap={16} />
            <YAxis {...AXIS} axisLine={false} width={44} allowDecimals={false} tickFormatter={axisFormat} />
            <Tooltip
              cursor={{ fill: "var(--color-surface)" }}
              content={(p) => <ChartTooltip active={p.active} label={p.label} payload={p.payload} series={series} format={format} total />}
            />
            <BarStack radius={[4, 4, 0, 0]}>
              {series.map((s) => (
                // Le contour couleur de fond sépare les segments sans ajouter d'encre.
                <Bar key={s.key} dataKey={s.key} fill={s.color} maxBarSize={24} stroke="var(--color-card)" strokeWidth={1} isAnimationActive={false} />
              ))}
            </BarStack>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}

/** Courbes : évolution d'une ou plusieurs mesures de même unité, avec objectif facultatif. */
export function LineTrend({
  title,
  subtitle,
  points,
  series,
  format = formatNumber,
  axisFormat = format,
  xLabel = "Date",
  target,
  ticks,
  className,
}: SeriesChartProps & {
  target?: { value: number; label: string };
  /** Graduations de l'axe des valeurs ; la première et la dernière fixent l'échelle. */
  ticks?: number[];
}) {
  return (
    <ChartCard title={title} subtitle={subtitle} className={className} table={<ValuesTable series={series} points={points} format={format} xLabel={xLabel} />}>
      {series.length > 1 ? <Legend series={series} shape="line" /> : null}
      <div className="mt-3 h-60">
        <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 400, height: 240 }}>
          <LineChart data={points} margin={MARGIN} accessibilityLayer>
            <CartesianGrid vertical={false} stroke="var(--color-chart-grid)" />
            <XAxis dataKey="label" {...AXIS} minTickGap={16} />
            <YAxis {...AXIS} axisLine={false} width={44} domain={ticks ? [ticks[0], ticks[ticks.length - 1]] : undefined} ticks={ticks} tickFormatter={axisFormat} />
            <Tooltip
              cursor={{ stroke: "var(--color-chart-axis)", strokeWidth: 1 }}
              content={(p) => <ChartTooltip active={p.active} label={p.label} payload={p.payload} series={series} format={format} total={false} />}
            />
            {target ? (
              <ReferenceLine
                y={target.value}
                stroke="var(--color-muted)"
                strokeWidth={1.5}
                strokeDasharray="6 4"
                label={{ value: target.label, position: "insideTopLeft", fill: "var(--color-muted)", fontSize: 11 }}
              />
            ) : null}
            {series.map((s) => (
              <Line
                key={s.key}
                dataKey={s.key}
                type="linear"
                stroke={s.color}
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                dot={points.length <= 14 ? { r: 4, fill: s.color, stroke: "var(--color-card)", strokeWidth: 2 } : false}
                activeDot={{ r: 5, stroke: "var(--color-card)", strokeWidth: 2 }}
                isAnimationActive={false}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}

/** Barres horizontales triées, valeur en bout de barre : comparaison de catégories. */
export function RankedBars({
  title,
  subtitle,
  items,
  format = formatNumber,
  className,
}: {
  title: string;
  subtitle?: string;
  items: { label: string; value: number; color?: string }[];
  format?: Format;
  className?: string;
}) {
  const max = Math.max(1, ...items.map((i) => i.value));
  const total = items.reduce((sum, i) => sum + i.value, 0) || 1;
  return (
    <ChartCard title={title} subtitle={subtitle} className={className}>
      <ul className="space-y-3">
        {items.map((item) => (
          <li key={item.label}>
            <div className="flex items-baseline justify-between gap-3 text-xs">
              <span className="min-w-0 truncate text-muted">{item.label}</span>
              <span className="shrink-0 text-muted-soft">
                <span className="font-bold tabular-nums text-ink">{format(item.value)}</span> · {Math.round((item.value / total) * 100)} %
              </span>
            </div>
            <span
              aria-hidden="true"
              className="mt-1 block h-2.5 min-w-1 rounded-r-chip"
              style={{ width: `${(item.value / max) * 100}%`, background: item.color ?? "var(--color-chart-1)" }}
            />
          </li>
        ))}
      </ul>
      {items.length === 0 ? <p className="py-6 text-center text-xs text-muted-soft">Aucune donnée sur cette période.</p> : null}
    </ChartCard>
  );
}

/** Courbe miniature d'un indicateur ; la valeur est toujours écrite à côté. */
export function Sparkline({ values, className }: { values: number[]; className?: string }) {
  if (values.length < 2) return null;
  const min = Math.min(...values);
  const span = Math.max(...values) - min || 1;
  const points = values.map((v, i) => `${(i / (values.length - 1)) * 100},${28 - ((v - min) / span) * 24}`).join(" ");
  return (
    <svg viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden="true" className={cn("text-brand", className)}>
      <polyline points={points} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
