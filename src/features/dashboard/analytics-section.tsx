"use client";

import { useMemo, useState } from "react";
import { WarningIcon } from "@/components/icons";
import { StatusBadge } from "@/components/ui/badge";
import { ChartCard, LineTrend, RankedBars, Sparkline, StackedColumns, type ChartSeries } from "@/components/ui/chart";
import { createColumns, DataTable, type DataColumn } from "@/components/ui/data-table";
import { Gauge } from "@/components/ui/gauge";
import { Segmented } from "@/components/ui/tabs";
import { CHANNEL_META, CHANNEL_ORDER, CHANNEL_SERIES } from "@/lib/channels";
import { cn } from "@/lib/utils";
import { analyze, formatDuration, type AgentRow, type ChannelFilter, type Kpi, type Period } from "./analytics";
import { buildHistory, HOURS, SLA_TARGET } from "./data";

const PERIODS: { value: Period; label: string }[] = [
  { value: 7, label: "7 jours" },
  { value: 30, label: "30 jours" },
  { value: 91, label: "13 semaines" },
];

const CHANNELS: { value: ChannelFilter; label: string }[] = [
  { value: "tous", label: "Tous les canaux" },
  ...CHANNEL_ORDER.map((c) => ({ value: c, label: CHANNEL_META[c].plural })),
];

const CASE_SERIES: ChartSeries[] = [
  { key: "opened", label: "Cases créés", color: "var(--color-chart-1)" },
  { key: "closed", label: "Cases résolus", color: "var(--color-chart-2)" },
];
const SLA_SERIES: ChartSeries[] = [{ key: "sla", label: "SLA respecté", color: "var(--color-chart-2)" }];
const DAYS = ["Dim.", "Lun.", "Mar.", "Mer.", "Jeu.", "Ven.", "Sam."];

const decimal = (value: number) => `${value.toLocaleString("fr-FR")} %`;

const column = createColumns<AgentRow>();
const AGENT_COLUMNS: DataColumn<AgentRow>[] = [
  column.accessor("name", { meta: { label: "Agent", primary: true }, cell: (c) => <span className="font-bold text-ink">{c.getValue()}</span> }),
  column.accessor("team", { meta: { label: "Équipe" } }),
  column.accessor("interactions", { meta: { label: "Interactions", align: "end" }, cell: (c) => c.getValue().toLocaleString("fr-FR") }),
  column.accessor("dmt", { meta: { label: "DMT", align: "end" }, cell: (c) => formatDuration(c.getValue()) }),
  column.accessor("resolution", { meta: { label: "1er contact", align: "end" }, cell: (c) => decimal(c.getValue()) }),
  column.accessor("sla", {
    meta: { label: "SLA", align: "end" },
    cell: (c) => <StatusBadge tone={c.getValue() >= SLA_TARGET ? "success" : "warning"}>{decimal(c.getValue())}</StatusBadge>,
  }),
  column.accessor("satisfaction", { meta: { label: "Satisfaction", align: "end" }, cell: (c) => decimal(c.getValue()) }),
  column.accessor("sales", { meta: { label: "Ventes", align: "end" }, cell: (c) => c.getValue().toLocaleString("fr-FR") }),
];

function KpiTile({ kpi }: { kpi: Kpi }) {
  return (
    <article className="flex min-w-0 flex-col rounded-panel bg-card p-3.5 shadow-card sm:p-4">
      <p className="text-xs text-muted">{kpi.label}</p>
      <p className="mt-auto pt-2 text-2xl font-bold text-ink">{kpi.value}</p>
      <p className={cn("mt-0.5 text-xs", kpi.isGood === null ? "text-muted-soft" : kpi.isGood ? "text-success-strong" : "text-danger")}>
        {kpi.delta} <span className="text-muted-soft">vs période préc.</span>
      </p>
      <Sparkline values={kpi.trend} className="mt-2 h-8 w-full" />
    </article>
  );
}

function Heatmap({ rows }: { rows: { day: number; values: number[] }[] }) {
  const max = Math.max(1, ...rows.flatMap((r) => r.values));
  return (
    <div className="relative overflow-x-auto">
      <table className="w-full min-w-110 table-fixed border-separate border-spacing-0.5 text-center text-micro">
        <thead className="text-muted-soft">
          <tr>
            <th className="w-9"><span className="sr-only">Jour</span></th>
            {HOURS.map((h) => (
              <th key={h} className="py-1 font-normal">{h}h</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.day}>
              <th scope="row" className="text-left font-normal text-muted-soft">{DAYS[row.day]}</th>
              {row.values.map((v, i) => (
                <td
                  key={HOURS[i]}
                  className="h-7.5 rounded-chip tabular-nums text-ink"
                  style={{ background: `color-mix(in oklab, var(--color-chart-1) ${Math.round(6 + (v / max) * 84)}%, var(--color-card))` }}
                >
                  {v}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Analyse d'activité : filtres, indicateurs, graphiques, alertes et performance des agents. */
export default function AnalyticsSection() {
  const [period, setPeriod] = useState<Period>(30);
  const [channel, setChannel] = useState<ChannelFilter>("tous");
  const history = useMemo(() => buildHistory(), []);
  const data = useMemo(() => analyze(history, period, channel), [history, period, channel]);
  const step = period > 30 ? "par semaine" : "par jour";
  const series = channel === "tous" ? CHANNEL_SERIES : CHANNEL_SERIES.filter((s) => s.key === channel);

  return (
    <section aria-label="Analyse d'activité" className="space-y-3.5">
      <div className="flex flex-wrap items-center gap-2.5">
        <h2 className="mr-1 text-heading font-bold text-ink">Analyse d&apos;activité</h2>
        <StatusBadge tone="warning">Données de test</StatusBadge>
        <div className="flex w-full min-w-0 flex-wrap gap-2.5 xl:ml-auto xl:w-auto">
          <Segmented label="Période" options={PERIODS} value={period} onChange={setPeriod} />
          <Segmented label="Canal" options={CHANNELS} value={channel} onChange={setChannel} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5 md:grid-cols-3 md:gap-3.5 2xl:grid-cols-6">
        {data.kpis.map((k) => (
          <KpiTile key={k.id} kpi={k} />
        ))}
      </div>

      <div className="grid grid-cols-1 gap-3.5 xl:grid-cols-3">
        <StackedColumns className="xl:col-span-2" title="Volume d'interactions" subtitle={`Interactions traitées ${step}, par canal`} points={data.volumePoints} series={series} />
        <RankedBars title="Motifs de contact" subtitle="Nombre d'interactions sur la période" items={data.reasons} />
      </div>

      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-2">
        <LineTrend title="Cases créés et résolus" subtitle={`Nombre de cases ${step}`} points={data.casePoints} series={CASE_SERIES} />
        <LineTrend
          title="Respect du SLA"
          subtitle={`Part des interactions traitées dans les délais, ${step}`}
          points={data.slaPoints}
          series={SLA_SERIES}
          format={(v) => `${v.toLocaleString("fr-FR")} %`}
          target={{ value: SLA_TARGET, label: `Objectif ${SLA_TARGET} %` }}
          ticks={[70, 80, 90, 100]}
        />
      </div>

      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-2 2xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <ChartCard title="Charge par heure" subtitle="Interactions par heure, en moyenne sur la période" className="lg:max-2xl:col-span-2">
          <Heatmap rows={data.heatmap} />
        </ChartCard>

        <ChartCard title="Objectifs de vente" subtitle="Ventes réalisées par rapport à l'objectif">
          <ul className="space-y-4">
            {data.targets.map((t) => {
              const rate = (t.done / t.target) * 100;
              return (
                <li key={t.channel}>
                  <div className="flex items-baseline justify-between gap-3 text-xs">
                    <span className="text-muted">{t.label}</span>
                    <span className="text-muted-soft">
                      <span className="font-bold tabular-nums text-ink">{t.done}</span> / {t.target}
                    </span>
                  </div>
                  <Gauge value={rate} tone={rate >= 100 ? "sla" : "brand"} label={`Objectif ${t.label}`} className="mt-1.5 h-2.5 w-full" />
                  <p className="mt-1 text-micro text-muted-soft">{rate >= 100 ? "Objectif atteint" : `${Math.floor(rate)} % de l'objectif`}</p>
                </li>
              );
            })}
          </ul>
        </ChartCard>

        <ChartCard title="Alertes de pilotage" subtitle="Dérives détectées sur la période" align="start">
          <ul className="space-y-2">
            {data.alerts.map((a) => (
              <li key={a.id} className="flex items-start gap-2.5 rounded-field bg-warning-soft p-3">
                <WarningIcon aria-hidden="true" className="mt-0.5 size-4.5 shrink-0 text-warning" />
                <p className="min-w-0 text-xs text-muted">
                  <span className="block font-bold text-ink">{a.title}</span>
                  {a.detail}
                </p>
              </li>
            ))}
          </ul>
          {data.alerts.length === 0 ? <p className="py-6 text-center text-xs text-muted-soft">Aucune dérive sur cette période.</p> : null}
        </ChartCard>
      </div>

      <DataTable
        title="Performance des agents"
        data={data.agents}
        columns={AGENT_COLUMNS}
        exportName="performance-agents"
        searchPlaceholder="Rechercher un agent ou une équipe"
        initialSorting={[{ id: "interactions", desc: true }]}
      />
    </section>
  );
}
