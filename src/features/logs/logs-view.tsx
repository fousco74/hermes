"use client";

import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { LogsIcon, StatsIcon, UserFocusIcon, WarningIcon } from "@/components/icons";
import { StatusBadge } from "@/components/ui/badge";
import { RankedBars, StackedColumns, type ChartPoint } from "@/components/ui/chart";
import { createColumns, DataTable, type DataColumn } from "@/components/ui/data-table";
import { StatCard } from "@/components/ui/stat-card";
import { FilterTabs, Segmented } from "@/components/ui/tabs";
import { countPerDay } from "@/lib/daily";
import { buildLogs, type LogCategory, type LogEntry, type LogLevel } from "./data";
import LogDetails from "./log-details";
import { CATEGORY_LABELS, formatLogDate, LEVEL_META, LEVEL_SERIES } from "./meta";

type Period = 1 | 7 | 30;
type LevelFilter = "tous" | LogLevel;
type CategoryFilter = "tout" | LogCategory;

const HOUR = 3_600_000;
const EMPTY: LogEntry[] = [];
const LOGS_KEY = ["logs"];
const CATEGORIES = Object.keys(CATEGORY_LABELS) as LogCategory[];

const PERIODS: { value: Period; label: string }[] = [
  { value: 1, label: "24 heures" },
  { value: 7, label: "7 jours" },
  { value: 30, label: "30 jours" },
];
const LEVELS: { value: LevelFilter; label: string }[] = [
  { value: "tous", label: "Tous les niveaux" },
  { value: "info", label: "Info" },
  { value: "warning", label: "Avertissements" },
  { value: "error", label: "Erreurs" },
];

const isRefusal = (log: LogEntry) => log.event === "Échec de connexion" || log.event === "Accès refusé";

/** Événements par heure et par niveau, sur les 24 heures qui précèdent `now`. */
function countPerHour(logs: LogEntry[], now: number): ChartPoint[] {
  const points = Array.from({ length: 24 }, (_, i): ChartPoint => {
    const hour = new Date(now - (23 - i) * HOUR).getHours();
    return { label: `${hour}h`, info: 0, warning: 0, error: 0 };
  });
  for (const log of logs) {
    const point = points[23 - Math.floor(now / HOUR) + Math.floor(new Date(log.createdAt).getTime() / HOUR)];
    if (point) point[log.level] = Number(point[log.level]) + 1;
  }
  return points;
}

function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : Math.round((sorted[middle - 1] + sorted[middle]) / 2);
}

const column = createColumns<LogEntry>();
const buildColumns = (open: (log: LogEntry) => void): DataColumn<LogEntry>[] => [
  column.accessor("event", {
    meta: { label: "Événement", primary: true },
    cell: ({ row, getValue }) => (
      <span className="block min-w-0">
        <span className="block font-bold text-ink">{getValue()}</span>
        <span className="block text-muted-soft">{row.original.detail}</span>
      </span>
    ),
  }),
  column.accessor((l) => LEVEL_META[l.level].label, {
    id: "level",
    meta: { label: "Niveau" },
    cell: ({ row, getValue }) => <StatusBadge tone={LEVEL_META[row.original.level].tone}>{getValue()}</StatusBadge>,
  }),
  column.accessor((l) => CATEGORY_LABELS[l.category], { id: "category", meta: { label: "Catégorie" } }),
  column.accessor("user", { meta: { label: "Utilisateur" } }),
  column.accessor("source", { meta: { label: "Adresse source" } }),
  // Date ISO : le tri texte suit l'ordre chronologique et l'export garde le fuseau.
  column.accessor("createdAt", {
    meta: { label: "Date", align: "end" },
    cell: (c) => <span className="whitespace-nowrap">{formatLogDate(c.getValue())}</span>,
  }),
  column.display({
    id: "details",
    enableSorting: false,
    meta: { label: "Détails", align: "end" },
    cell: ({ row }) => (
      <button
        type="button"
        aria-label={`Détails : ${row.original.event}, ${formatLogDate(row.original.createdAt)}`}
        onClick={() => open(row.original)}
        className="h-7 rounded-chip px-2 text-xs text-brand shadow-card transition-colors hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-brand pointer-coarse:h-9"
      >
        Détails
      </button>
    ),
  }),
];

/** Journal de l'application, en lecture seule : connexions, actions, administration, API et système. */
export default function LogsView({ userName }: { userName: string }) {
  const [period, setPeriod] = useState<Period>(7);
  const [level, setLevel] = useState<LevelFilter>("tous");
  const [category, setCategory] = useState<CategoryFilter>("tout");
  const [selected, setSelected] = useState<LogEntry | null>(null);
  const queryClient = useQueryClient();
  const { data = EMPTY, dataUpdatedAt, isLoading } = useQuery({ queryKey: LOGS_KEY, queryFn: () => buildLogs(), staleTime: Infinity });

  const columns = useMemo(() => buildColumns(setSelected), []);
  const inPeriod = useMemo(() => {
    const today = new Date(dataUpdatedAt);
    // Début calé sur une heure ou un jour entier : les indicateurs couvrent exactement les tranches du graphique.
    const start = period === 1 ? (Math.floor(dataUpdatedAt / HOUR) - 23) * HOUR : new Date(today.getFullYear(), today.getMonth(), today.getDate() - period + 1).getTime();
    return data.filter((l) => new Date(l.createdAt).getTime() >= start && (level === "tous" || l.level === level));
  }, [data, dataUpdatedAt, period, level]);
  const visible = useMemo(() => (category === "tout" ? inPeriod : inPeriod.filter((l) => l.category === category)), [inPeriod, category]);
  const points = useMemo(
    () => (period === 1 ? countPerHour(visible, dataUpdatedAt) : countPerDay(visible, period, ["info", "warning", "error"], (l) => l.level)),
    [visible, dataUpdatedAt, period],
  );
  const users = useMemo(() => {
    const counts = new Map<string, number>();
    for (const l of visible) counts.set(l.user, (counts.get(l.user) ?? 0) + 1);
    return [...counts].map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value);
  }, [visible]);
  const responseTime = median(visible.flatMap((l) => (l.request ? [l.request.durationMs] : [])));

  /** Tout export est lui-même tracé (C1-ENF-21). */
  const traceExport = () => {
    const now = Date.now();
    queryClient.setQueryData<LogEntry[]>(LOGS_KEY, (logs = []) => [
      {
        id: `export-${now}`,
        createdAt: new Date(now).toISOString(),
        level: "info",
        category: "action",
        event: "Export CSV",
        detail: "Journal de l'application",
        user: userName,
        source: "Poste actuel",
        correlationId: now.toString(16).slice(-8),
      },
      ...logs,
    ]);
  };

  return (
    <div className="space-y-3.5">
      <div className="flex flex-wrap items-center gap-2.5">
        <h1 className="mr-1 text-heading font-bold text-ink">Logs de l&apos;application</h1>
        <StatusBadge tone="warning">Données de test</StatusBadge>
        <div className="flex w-full min-w-0 flex-wrap gap-2.5 xl:ml-auto xl:w-auto">
          <Segmented label="Période" options={PERIODS} value={period} onChange={setPeriod} />
          <Segmented label="Niveau" options={LEVELS} value={level} onChange={setLevel} />
        </div>
      </div>

      <section aria-label="Indicateurs" className="grid grid-cols-2 gap-2.5 md:gap-3.5 xl:grid-cols-4">
        <StatCard tone="info" icon={LogsIcon} label="Événements" value={visible.length} />
        <StatCard tone="danger" icon={WarningIcon} label="Erreurs" value={visible.filter((l) => l.level === "error").length} />
        <StatCard tone="brand" icon={UserFocusIcon} label="Accès refusés" value={visible.filter(isRefusal).length} />
        <StatCard tone="success" icon={StatsIcon} label="Réponse API médiane" value={responseTime ?? "—"} unit={responseTime === null ? undefined : "ms"} />
      </section>

      <div className="grid grid-cols-1 gap-3.5 xl:grid-cols-3">
        <StackedColumns
          className="xl:col-span-2"
          title="Événements par niveau"
          subtitle={period === 1 ? "Par heure, sur 24 heures" : `Par jour, sur ${period} jours`}
          points={points}
          series={LEVEL_SERIES}
          xLabel={period === 1 ? "Heure" : "Date"}
        />
        <RankedBars title="Activité par utilisateur" subtitle="Nombre d'événements" items={users} />
      </div>

      <DataTable
        title="Journal"
        data={visible}
        columns={columns}
        exportName="logs"
        onExport={traceExport}
        searchPlaceholder="Événement, utilisateur, adresse…"
        initialSorting={[{ id: "createdAt", desc: true }]}
        pageSize={12}
        isLoading={isLoading}
        emptyLabel="Aucun événement pour ces filtres."
        filters={
          <FilterTabs
            label="Filtrer par catégorie"
            value={category}
            onChange={setCategory}
            options={[
              { value: "tout" as CategoryFilter, label: "Tout", count: inPeriod.length },
              ...CATEGORIES.map((c) => ({ value: c as CategoryFilter, label: CATEGORY_LABELS[c], count: inPeriod.filter((l) => l.category === c).length })),
            ]}
          />
        }
      />

      {selected ? <LogDetails log={selected} onClose={() => setSelected(null)} /> : null}
    </div>
  );
}
