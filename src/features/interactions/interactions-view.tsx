"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ConnectIcon, PersonIcon, PhoneSolidIcon, TimeIcon } from "@/components/icons";
import { RankedBars, StackedColumns } from "@/components/ui/chart";
import { createColumns, DataTable, type DataColumn } from "@/components/ui/data-table";
import { StatCard } from "@/components/ui/stat-card";
import { FilterTabs } from "@/components/ui/tabs";
import { getJSON } from "@/lib/api";
import { CHANNEL_META, CHANNEL_ORDER, CHANNEL_SERIES } from "@/lib/channels";
import { countPerDay } from "@/lib/daily";
import { cn } from "@/lib/utils";
import type { InteractionChannelDTO, InteractionDTO } from "@/types/api";

type Filter = "tout" | InteractionChannelDTO;

const DAYS = 21;
const EMPTY: InteractionDTO[] = [];

const column = createColumns<InteractionDTO>();
const COLUMNS: DataColumn<InteractionDTO>[] = [
  column.accessor((i) => CHANNEL_META[i.channel].label, {
    id: "canal",
    meta: { label: "Canal", primary: true },
    cell: ({ row, getValue }) => {
      const meta = CHANNEL_META[row.original.channel];
      return (
        <span className="flex items-center gap-2.5 font-bold text-ink">
          <span className={cn("grid size-8 shrink-0 place-items-center rounded-full", meta.className)}>
            <meta.icon className="size-4" />
          </span>
          {getValue()}
        </span>
      );
    },
  }),
  column.accessor("clientName", {
    meta: { label: "Client" },
    cell: ({ row, getValue }) => (
      <Link href={`/vue-360/${row.original.clientId}`} className="text-brand underline-offset-2 hover:underline">
        {getValue()}
      </Link>
    ),
  }),
  column.accessor("title", { meta: { label: "Objet" } }),
  column.accessor("subtitle", { meta: { label: "Détail" }, cell: (c) => <span className="min-w-0 break-words">{c.getValue() || "—"}</span> }),
  // Année en premier pour que le tri texte suive l'ordre chronologique.
  column.accessor((i) => `${i.dateLabel.split(".").reverse().join("-")} ${i.timeLabel}`, {
    id: "date",
    meta: { label: "Date", align: "end" },
    cell: ({ row }) => (
      <span className="whitespace-nowrap">
        {row.original.dateLabel} · {row.original.timeLabel}
      </span>
    ),
  }),
];

export default function InteractionsView() {
  const [filter, setFilter] = useState<Filter>("tout");
  const { data = EMPTY, isLoading, isError, error } = useQuery({
    queryKey: ["interactions"],
    queryFn: () => getJSON<InteractionDTO[]>("/api/interactions"),
  });

  const visible = useMemo(() => (filter === "tout" ? data : data.filter((i) => i.channel === filter)), [data, filter]);
  const perDay = useMemo(() => countPerDay(data, DAYS, CHANNEL_ORDER, (i) => i.channel), [data]);
  const countOf = (channel: InteractionChannelDTO) => data.filter((i) => i.channel === channel).length;
  const today = new Date().toDateString();
  const calls = countOf("appel-entrant") + countOf("appel-sortant");

  return (
    <div className="space-y-3.5">
      <section aria-label="Indicateurs" className="grid grid-cols-2 gap-2.5 md:gap-3.5 xl:grid-cols-4">
        <StatCard tone="info" icon={ConnectIcon} label="Dernières interactions" value={data.length} />
        <StatCard tone="pink" icon={TimeIcon} label="Aujourd'hui" value={data.filter((i) => new Date(i.createdAt).toDateString() === today).length} />
        <StatCard tone="success" icon={PhoneSolidIcon} label="Part des appels" value={data.length ? Math.round((calls / data.length) * 100) : 0} unit="%" />
        <StatCard tone="brand" icon={PersonIcon} label="Clients contactés" value={new Set(data.map((i) => i.clientId)).size} />
      </section>

      <div className="grid grid-cols-1 gap-3.5 xl:grid-cols-3">
        <StackedColumns className="xl:col-span-2" title="Interactions par jour" subtitle={`${DAYS} derniers jours, par canal`} points={perDay} series={CHANNEL_SERIES} />
        <RankedBars
          title="Répartition par canal"
          subtitle="Sur les dernières interactions"
          items={CHANNEL_ORDER.map((c) => ({ label: CHANNEL_META[c].plural, value: countOf(c), color: CHANNEL_META[c].color })).sort((a, b) => b.value - a.value)}
        />
      </div>

      <DataTable
        title="Interactions"
        data={visible}
        columns={COLUMNS}
        exportName="interactions"
        searchPlaceholder="Rechercher un client, un objet…"
        initialSorting={[{ id: "date", desc: true }]}
        isLoading={isLoading}
        error={isError ? (error as Error).message : undefined}
        emptyLabel="Aucune interaction."
        filters={
          <FilterTabs
            label="Filtrer par canal"
            value={filter}
            onChange={setFilter}
            options={[
              { value: "tout" as Filter, label: "Tout", count: data.length },
              ...CHANNEL_ORDER.map((c) => ({ value: c as Filter, label: CHANNEL_META[c].plural, count: countOf(c) })),
            ]}
          />
        }
      />
    </div>
  );
}
