"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { BillCheckIcon, PersonIcon, ServicesIcon, ToolboxIcon } from "@/components/icons";
import { RankedBars } from "@/components/ui/chart";
import { createColumns, DataTable, type DataColumn } from "@/components/ui/data-table";
import { Gauge } from "@/components/ui/gauge";
import { StatCard } from "@/components/ui/stat-card";
import { getJSON } from "@/lib/api";
import type { ServiceAggDTO, StatsDTO } from "@/types/api";

interface ServiceRow extends ServiceAggDTO {
  /** Part des abonnements, en pourcentage. */
  share: number;
}

const column = createColumns<ServiceRow>();
const COLUMNS: DataColumn<ServiceRow>[] = [
  column.accessor("name", {
    meta: { label: "Service", primary: true },
    cell: (c) => (
      <span className="flex items-center gap-2.5 font-bold text-ink">
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-soft text-brand">
          <ToolboxIcon className="size-4.5" />
        </span>
        {c.getValue()}
      </span>
    ),
  }),
  column.accessor("detail", { meta: { label: "Offre" } }),
  column.accessor("subscribers", { meta: { label: "Abonnés", align: "end" } }),
  column.accessor("share", {
    meta: { label: "Part", align: "end" },
    cell: (c) => (
      <span className="inline-flex items-center justify-end gap-2.5">
        <Gauge value={c.getValue()} tone="brand" label="Part des abonnements" className="h-1.5 w-16" />
        <span className="w-9">{c.getValue()} %</span>
      </span>
    ),
  }),
];

export default function ServicesView() {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["services"],
    queryFn: () => getJSON<ServiceAggDTO[]>("/api/services"),
  });
  const { data: stats } = useQuery({ queryKey: ["stats"], queryFn: () => getJSON<StatsDTO>("/api/stats") });

  const rows = useMemo<ServiceRow[]>(() => {
    const total = (data ?? []).reduce((sum, s) => sum + s.subscribers, 0) || 1;
    return (data ?? []).map((s) => ({ ...s, share: Math.round((s.subscribers / total) * 100) }));
  }, [data]);
  const subscriptions = rows.reduce((sum, s) => sum + s.subscribers, 0);
  const perClient = stats?.clients ? (subscriptions / stats.clients).toLocaleString("fr-FR", { maximumFractionDigits: 1 }) : "—";

  return (
    <div className="space-y-3.5">
      <section aria-label="Indicateurs" className="grid grid-cols-2 gap-2.5 md:gap-3.5 xl:grid-cols-4">
        <StatCard tone="brand" icon={ServicesIcon} label="Services au catalogue" value={data ? rows.length : "—"} />
        <StatCard tone="success" icon={BillCheckIcon} label="Abonnements actifs" value={data ? subscriptions : "—"} />
        <StatCard tone="info" icon={PersonIcon} label="Services par client" value={perClient} unit="en moyenne" />
        <StatCard tone="pink" icon={ToolboxIcon} label="Part du premier service" value={rows[0]?.share ?? "—"} unit="%" />
      </section>

      <div className="grid grid-cols-1 items-start gap-3.5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
        <RankedBars title="Services les plus souscrits" subtitle="Nombre d'abonnés" items={rows.slice(0, 8).map((s) => ({ label: s.name, value: s.subscribers }))} />
        <DataTable
          title="Catalogue des services"
          data={rows}
          columns={COLUMNS}
          exportName="services"
          searchPlaceholder="Rechercher un service"
          initialSorting={[{ id: "subscribers", desc: true }]}
          isLoading={isLoading}
          error={isError ? (error as Error).message : undefined}
          emptyLabel="Aucun service."
        />
      </div>
    </div>
  );
}
