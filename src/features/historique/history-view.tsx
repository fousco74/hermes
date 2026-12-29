"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ComplaintIcon, ConnectIcon, HistoryIcon, PersonIcon, SearchLineIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { StackedColumns, type ChartSeries } from "@/components/ui/chart";
import { Card } from "@/components/ui/panel";
import { StatCard } from "@/components/ui/stat-card";
import { FilterTabs } from "@/components/ui/tabs";
import { getJSON } from "@/lib/api";
import { countPerDay } from "@/lib/daily";
import { normalizeText } from "@/lib/text";
import { cn } from "@/lib/utils";
import type { HistoryItemDTO } from "@/types/api";

type Filter = "tout" | HistoryItemDTO["type"];

const EMPTY: HistoryItemDTO[] = [];
const DAYS = 21;
const STEP = 15;

const SERIES: ChartSeries[] = [
  { key: "reclamation", label: "Cases", color: "var(--color-chart-1)" },
  { key: "interaction", label: "Interactions", color: "var(--color-chart-2)" },
];

export default function HistoryView() {
  const [filter, setFilter] = useState<Filter>("tout");
  const [search, setSearch] = useState("");
  const [limit, setLimit] = useState(STEP);
  const { data = EMPTY, isLoading, isError, error } = useQuery({
    queryKey: ["history"],
    queryFn: () => getJSON<HistoryItemDTO[]>("/api/history"),
  });

  const perDay = useMemo(() => countPerDay(data, DAYS, SERIES.map((s) => s.key), (i) => i.type), [data]);
  const visible = useMemo(() => {
    const query = normalizeText(search);
    return data.filter(
      (i) => (filter === "tout" || i.type === filter) && (!query || normalizeText(`${i.title} ${i.subtitle} ${i.clientName}`).includes(query)),
    );
  }, [data, filter, search]);

  const groups = new Map<string, HistoryItemDTO[]>();
  for (const item of visible.slice(0, limit)) groups.set(item.dateLabel, [...(groups.get(item.dateLabel) ?? []), item]);
  const countOf = (type: HistoryItemDTO["type"]) => data.filter((i) => i.type === type).length;

  return (
    <div className="space-y-3.5">
      <section aria-label="Indicateurs" className="grid grid-cols-2 gap-2.5 md:gap-3.5 xl:grid-cols-4">
        <StatCard tone="pink" icon={HistoryIcon} label="Dernières activités" value={data.length} />
        <StatCard tone="danger" icon={ComplaintIcon} label="Actions sur les cases" value={countOf("reclamation")} />
        <StatCard tone="info" icon={ConnectIcon} label="Interactions" value={countOf("interaction")} />
        <StatCard tone="brand" icon={PersonIcon} label="Clients concernés" value={new Set(data.map((i) => i.clientName)).size} />
      </section>

      <div className="grid grid-cols-1 items-start gap-3.5 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Card aria-label="Historique d'activité" className="min-w-0 p-4 max-xl:order-2 sm:p-5">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="mr-auto text-sm font-bold text-ink">Historique d&apos;activité</h1>
            <label className="flex h-8.75 min-w-0 grow items-center gap-2 rounded-field bg-surface px-3 shadow-field focus-within:ring-2 focus-within:ring-brand/40 pointer-coarse:h-11 sm:max-w-72">
              <SearchLineIcon aria-hidden="true" className="size-4 shrink-0 text-muted-soft" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Référence, client, objet…"
                aria-label="Rechercher dans l'historique"
                className="w-full min-w-0 bg-transparent text-sm text-ink outline-none placeholder:text-subtle"
              />
            </label>
          </div>
          <div className="mt-4">
            <FilterTabs
              label="Filtrer par type"
              value={filter}
              onChange={setFilter}
              options={[
                { value: "tout", label: "Tout", count: data.length },
                { value: "reclamation", label: "Cases", count: countOf("reclamation") },
                { value: "interaction", label: "Interactions", count: countOf("interaction") },
              ]}
            />
          </div>

          {isLoading ? <p className="py-10 text-center text-sm text-muted">Chargement…</p> : null}
          {isError ? <p className="py-10 text-center text-sm text-danger">{(error as Error).message}</p> : null}
          {!isLoading && !isError && visible.length === 0 ? <p className="py-10 text-center text-sm text-muted">Aucune activité.</p> : null}

          <ol className="mt-5 space-y-5">
            {[...groups].map(([day, items]) => (
              <li key={day}>
                <h2 className="text-xs font-bold text-muted">{day}</h2>
                <ol className="mt-3">
                  {items.map((item) => {
                    const isCase = item.type === "reclamation";
                    const Icon = isCase ? ComplaintIcon : ConnectIcon;
                    return (
                      <li key={item.id} className="group flex gap-3.5">
                        <div className="flex flex-col items-center">
                          <span className={cn("grid size-9 shrink-0 place-items-center rounded-full", isCase ? "bg-danger-soft text-danger" : "bg-info-tint text-info")}>
                            <Icon className="size-4" />
                          </span>
                          <span className="my-1 w-px flex-1 bg-line group-last:hidden" />
                        </div>
                        <div className="min-w-0 flex-1 pb-4">
                          <div className="flex items-baseline justify-between gap-3">
                            <p className="min-w-0 text-sm font-bold text-ink">{item.title}</p>
                            <p className="shrink-0 text-xs text-muted-soft">{item.timeLabel}</p>
                          </div>
                          <p className="text-xs text-muted">{item.subtitle}</p>
                          <p className="mt-1 text-xs text-muted-soft">{item.clientName}</p>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </li>
            ))}
          </ol>
          {visible.length > limit ? (
            <Button variant="light" className="mx-auto mt-2" onClick={() => setLimit((n) => n + STEP)}>
              Afficher plus ({visible.length - limit})
            </Button>
          ) : null}
        </Card>

        <StackedColumns title="Activité par jour" subtitle={`${DAYS} derniers jours`} points={perDay} series={SERIES} />
      </div>
    </div>
  );
}
