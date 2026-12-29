"use client";

import { useMemo, useState } from "react";
import { ChatFillIcon, PhoneIcon, RefreshIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Pagination, usePagination } from "@/components/ui/pagination";
import { Card } from "@/components/ui/panel";
import NextClientButton from "@/features/appel/components/next-client-button";
import { cn } from "@/lib/utils";
import { REPEAT_THRESHOLD, useQueue, useTakeQueueEntry } from "../hooks/use-queue";
import { QueueRowMenu } from "./queue-panel-live";

type Tab = "tout" | "appel" | "chat";

const PAGE_SIZE = 7;

const TABS: { id: Tab; label: string }[] = [
  { id: "tout", label: "Tout" },
  { id: "appel", label: "Appel" },
  { id: "chat", label: "Chat" },
];

function ChannelCell({ channel }: { channel: "appel" | "chat" }) {
  const Icon = channel === "appel" ? PhoneIcon : ChatFillIcon;
  return (
    <span className="inline-flex items-center gap-1.5 text-muted">
      <Icon className="h-[15px] w-[15px] text-info" />
      {channel === "appel" ? "Appel" : "Chat"}
    </span>
  );
}

export default function QueueTableLive() {
  const [tab, setTab] = useState<Tab>("tout");
  const { data: entries = [], isLoading, isError, error, refetch, isFetching } = useQueue();
  const take = useTakeQueueEntry();

  const visible = useMemo(
    () => (tab === "tout" ? entries : entries.filter((e) => e.channel === tab)),
    [entries, tab],
  );
  const { page, pageCount, setPage, pageItems } = usePagination(visible, PAGE_SIZE);

  return (
    <Card className="flex min-w-0 flex-col p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <h2 className="text-sm font-bold text-ink">{"File d'attente"}</h2>
          <span className="grid h-[25px] min-w-[35px] place-items-center rounded-chip bg-brand-soft px-2 text-xs font-bold text-brand shadow-card">
            {entries.length}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <Button variant="light" onClick={() => refetch()}>
            <RefreshIcon className={cn("size-4.5", isFetching && "animate-spin")} />
            Actualiser
          </Button>
          <NextClientButton size="md" icon={false} className="min-w-31" />
        </div>
      </div>

      <div className="mt-5 flex gap-8 border-b border-black/10">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={cn(
              "-mb-px border-b-[3px] pb-2 text-sm transition-colors",
              tab === t.id
                ? "border-brand text-brand"
                : "border-transparent text-muted hover:text-ink",
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="@container mt-2 flex-1">
        <table className="block w-full border-collapse @xl:table">
          <thead className="hidden @xl:table-header-group">
            <tr className="text-left text-sm font-bold text-ink">
              <th className="py-3 text-center font-bold">Position</th>
              <th className="py-3 font-bold">Client</th>
              <th className="py-3 font-bold">Canal</th>
              <th className="py-3 text-center font-bold">{"Temps d'attente"}</th>
              <th className="py-3 font-bold">Motif</th>
              <th className="py-3 text-right font-bold">Actions</th>
            </tr>
          </thead>
          <tbody className="block @xl:table-row-group">
            {pageItems.map((entry) => {
              const isRepeat = entry.contactsToday >= REPEAT_THRESHOLD;
              return (
              <tr key={entry.id} className="grid grid-cols-[28px_minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1.5 border-b border-black/5 py-3 last:border-b-0 @xl:table-row">
                <td className="text-center text-xs font-bold text-ink @xl:py-3">{entry.position}</td>
                <td className="@xl:py-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <p
                      className={cn(
                        "text-xs font-bold",
                        isRepeat ? "text-danger" : "text-ink",
                      )}
                    >
                      {entry.phone}
                    </p>
                    {isRepeat ? (
                      <span
                        title={`Ce client a contacté ${entry.contactsToday} fois aujourd'hui`}
                        className="inline-flex items-center gap-1 rounded-full bg-danger/10 px-2 py-0.5 text-micro font-bold text-danger"
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-danger" />
                        Rappel · {entry.contactsToday}×
                      </span>
                    ) : null}
                  </div>
                  <p className="text-xs text-muted">{entry.name}</p>
                </td>
                <td className="col-start-3 row-start-2 text-xs @xl:py-3">
                  <ChannelCell channel={entry.channel} />
                </td>
                <td className="text-center text-xs font-bold text-ink @xl:py-3 @xl:font-normal @xl:text-muted">{entry.waitTime}</td>
                <td className="col-start-2 row-start-2 text-xs text-muted @xl:py-3">{entry.reason}</td>
                <td className="col-span-3 @xl:py-3">
                  <div className="flex items-center justify-end gap-2 @xl:pr-2">
                    <Button variant="light" size="sm" className="grow @xl:grow-0" onClick={() => take.mutate(entry)} disabled={take.isPending}>
                      Prendre en charge
                    </Button>
                    <QueueRowMenu entry={entry} />
                  </div>
                </td>
              </tr>
              );
            })}

            {isLoading ? (
              <tr className="block @xl:table-row">
                <td colSpan={6} className="block @xl:table-cell py-10 text-center text-sm text-muted">
                  Chargement de la file…
                </td>
              </tr>
            ) : null}
            {isError ? (
              <tr className="block @xl:table-row">
                <td colSpan={6} className="block @xl:table-cell py-10 text-center text-sm text-danger">
                  {(error as Error)?.message ?? "Erreur de chargement"}
                </td>
              </tr>
            ) : null}
            {!isLoading && !isError && visible.length === 0 ? (
              <tr className="block @xl:table-row">
                <td colSpan={6} className="block @xl:table-cell py-10 text-center text-sm text-muted">
                  Aucun client dans cette file.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      <Pagination page={page} pageCount={pageCount} onChange={setPage} className="mt-4 justify-end" />
    </Card>
  );
}
