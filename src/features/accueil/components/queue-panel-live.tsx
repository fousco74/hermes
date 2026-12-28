"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { DotsIcon, QueueIcon, RefreshIcon, SlidersIcon } from "@/components/icons";
import { Button, buttonClasses } from "@/components/ui/button";
import { Dropdown, DropdownItem } from "@/components/ui/dropdown";
import { Gauge } from "@/components/ui/gauge";
import { Pagination, usePagination } from "@/components/ui/pagination";
import { cn } from "@/lib/utils";
import { toast } from "@/stores/toast-store";
import type { QueueItemDTO } from "@/types/api";
import { REPEAT_THRESHOLD, useQueue, useTakeQueueEntry, waitGauge } from "../hooks/use-queue";

type ChannelFilter = "tout" | "appel" | "chat";

const FILTERS: { value: ChannelFilter; label: string }[] = [
  { value: "tout", label: "Tous les canaux" },
  { value: "appel", label: "Appels" },
  { value: "chat", label: "Chats" },
];

const PAGE_SIZE = 5;
const COLUMNS = "grid grid-cols-[44px_minmax(110px,1.3fr)_76px_minmax(90px,1.1fr)_148px] items-center gap-x-2";

/** Menu « … » d'une ligne de la file. */
export function QueueRowMenu({ entry }: { entry: QueueItemDTO }) {
  const router = useRouter();
  return (
    <Dropdown
      triggerLabel={`Plus d'actions pour ${entry.name}`}
      triggerClassName="grid size-6 place-items-center rounded-chip text-ink hover:bg-surface"
      trigger={<DotsIcon className="size-5" />}
    >
      {(close) => (
        <>
          <DropdownItem onSelect={() => router.push(`/vue-360/${entry.clientId}`)}>Voir la vue 360°</DropdownItem>
          <DropdownItem
            onSelect={() => {
              close();
              navigator.clipboard.writeText(entry.phone).then(
                () => toast.success("Numéro copié"),
                () => toast.error("Copie impossible"),
              );
            }}
          >
            Copier le numéro
          </DropdownItem>
        </>
      )}
    </Dropdown>
  );
}

/** « File d'attente » de l'accueil. */
export default function QueuePanelLive({ canTake }: { canTake: boolean }) {
  const [filter, setFilter] = useState<ChannelFilter>("tout");
  const { data: entries = [], isLoading, isError, error, refetch, isFetching } = useQueue();
  const take = useTakeQueueEntry();
  const visible = useMemo(
    () => (filter === "tout" ? entries : entries.filter((e) => e.channel === filter)),
    [entries, filter],
  );
  const { page, pageCount, setPage, pageItems } = usePagination(visible, PAGE_SIZE);

  return (
    <section className="flex min-w-0 flex-col rounded-panel bg-surface px-4 pb-4.5 pt-3.5 2xl:min-h-136 2xl:pl-6.5 2xl:pr-10.5">
      <div className="flex items-center justify-between gap-3 pl-2">
        <h2 className="flex items-center gap-1.5 text-sm font-bold text-ink">
          <QueueIcon className="size-6" />
          {"File d'attente"}
          <span className="ml-1 grid h-6.25 min-w-8.75 place-items-center rounded-chip bg-brand-tint px-2 text-brand">
            {entries.length}
          </span>
        </h2>
        <div className="flex gap-2">
          <Dropdown
            triggerLabel="Filtrer par canal"
            triggerClassName={cn(
              "grid h-7.5 w-8.75 place-items-center rounded-chip shadow-card transition-colors hover:bg-card",
              filter === "tout" ? "text-ink" : "bg-brand-soft text-brand",
            )}
            trigger={<SlidersIcon className="size-3.75" />}
          >
            {(close) =>
              FILTERS.map((f) => (
                <DropdownItem
                  key={f.value}
                  selected={f.value === filter}
                  onSelect={() => {
                    setFilter(f.value);
                    close();
                  }}
                >
                  {f.label}
                </DropdownItem>
              ))
            }
          </Dropdown>
          <button type="button" onClick={() => refetch()} className={buttonClasses({ variant: "light", size: "sm" })}>
            <RefreshIcon className={cn("size-4", isFetching && "animate-spin")} />
            Actualiser
          </button>
        </div>
      </div>

      <div className="mt-8 min-w-0 flex-1 overflow-x-auto md:overflow-visible">
        <div role="table" aria-label="File d'attente" className="min-w-130">
          <div role="row" className={cn(COLUMNS, "px-2 text-xs font-bold text-ink")}>
            <span role="columnheader">Position</span>
            <span role="columnheader" className="text-center">Client</span>
            <span role="columnheader" className="-mx-2 whitespace-nowrap text-center">{"Temps d'attente"}</span>
            <span role="columnheader" className="text-center">Motif</span>
            <span role="columnheader" className="text-center">Actions</span>
          </div>

          <div role="rowgroup" className="mt-2.5 space-y-2">
            {pageItems.map((entry) => {
              const repeat = entry.contactsToday >= REPEAT_THRESHOLD;
              const gauge = waitGauge(entry.waitTime);
              return (
                <div key={entry.id} role="row" className={cn(COLUMNS, "min-h-16.75 rounded-field bg-card px-2 py-2 shadow-card")}>
                  <span role="cell" className="text-center text-xs font-bold text-ink">{entry.position}</span>
                  <div role="cell" className="min-w-0 text-center text-xs">
                    <p
                      className={cn("whitespace-nowrap font-bold", repeat ? "text-danger" : "text-ink")}
                      title={repeat ? `A contacté le centre ${entry.contactsToday} fois aujourd'hui` : undefined}
                    >
                      {entry.phone}
                      {repeat ? <span className="sr-only"> (rappel : {entry.contactsToday} contacts aujourd&apos;hui)</span> : null}
                    </p>
                    <p className="mt-0.5 truncate text-muted">{entry.name}</p>
                  </div>
                  <div role="cell" className="flex flex-col items-center gap-1.5 text-xs text-muted">
                    {entry.waitTime}
                    <Gauge value={gauge.value} tone={gauge.tone} label="Délai d'attente restant" />
                  </div>
                  <p role="cell" className="line-clamp-2 text-center text-mini leading-3 text-muted">{entry.reason}</p>
                  <div role="cell" className="flex items-center justify-end gap-1">
                    {canTake ? (
                      <Button variant="take" size="sm" disabled={take.isPending} onClick={() => take.mutate(entry)} className="px-2 text-mini">
                        Prendre en charge
                      </Button>
                    ) : null}
                    <QueueRowMenu entry={entry} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {isLoading ? <p className="py-10 text-center text-sm text-muted">Chargement de la file…</p> : null}
        {isError ? <p className="py-10 text-center text-sm text-danger">{(error as Error).message}</p> : null}
        {!isLoading && !isError && visible.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted">Aucun client en attente.</p>
        ) : null}
      </div>

      <Pagination page={page} pageCount={pageCount} onChange={setPage} className="mt-4 justify-end" />
    </section>
  );
}
