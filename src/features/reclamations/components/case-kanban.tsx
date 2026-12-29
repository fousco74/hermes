"use client";

import { Fragment, useState } from "react";
import { ArrowRightIcon } from "@/components/icons";
import { STATUS_LABELS, STATUS_ORDER } from "@/lib/reclamations";
import { cn } from "@/lib/utils";
import type { ReclamationDTO, ReclamationStatus } from "@/types/api";
import { useMoveCase } from "../hooks/use-cases";
import CaseMenu from "./case-menu";

const CARD_CLASS: Record<ReclamationStatus, string> = {
  NOUVEAU: "bg-card",
  EN_ANALYSE: "bg-board-analyse",
  INTERVENTION: "bg-board-intervention",
  RESOLUTION: "bg-board-resolution",
  CLOTURE: "bg-board-cloture",
};

/** Vue Kanban : glisser une carte change son statut (le menu « … » fait la même chose au clavier). */
export default function CaseKanban({
  items,
  selectedId,
  onSelect,
}: {
  items: ReclamationDTO[];
  selectedId: string | undefined;
  onSelect: (id: string) => void;
}) {
  const move = useMoveCase();
  const [over, setOver] = useState<ReclamationStatus | null>(null);

  const drop = (id: string, status: ReclamationStatus) => {
    setOver(null);
    const item = items.find((r) => r.id === id);
    if (item && item.status !== status) move.mutate({ id, status });
  };

  return (
    <div className="flex-1 snap-x overflow-x-auto pb-1 md:snap-none">
      <div className="flex min-h-full min-w-300 md:min-w-210 items-stretch gap-0.5">
        {STATUS_ORDER.map((status, index) => {
          const cards = items.filter((r) => r.status === status);
          return (
            <Fragment key={status}>
              {index > 0 ? (
                <span aria-hidden="true" className="z-1 -mx-1 mt-3 grid size-4.75 shrink-0 place-items-center rounded-full bg-info-arrow text-white">
                  <ArrowRightIcon className="size-3" />
                </span>
              ) : null}
              <section
                aria-label={STATUS_LABELS[status]}
                onDragOver={(e) => {
                  e.preventDefault();
                  setOver(status);
                }}
                onDragLeave={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(null);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  drop(e.dataTransfer.getData("text/plain"), status);
                }}
                className={cn("min-w-0 flex-1 snap-center rounded-panel bg-board px-3 pb-3 pt-3.5 shadow-card", over === status && "ring-2 ring-brand/50")}
              >
                <h3 className="px-1 text-xs font-bold text-ink">
                  {STATUS_LABELS[status]} <span className="font-normal">({cards.length})</span>
                </h3>
                <ul className="mt-3 space-y-2.5">
                  {cards.map((r) => (
                    <li
                      key={r.id}
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData("text/plain", r.id);
                        e.dataTransfer.effectAllowed = "move";
                      }}
                      onDragEnd={() => setOver(null)}
                      className={cn(
                        "relative cursor-grab rounded-panel p-3 shadow-card active:cursor-grabbing",
                        CARD_CLASS[status],
                        r.id === selectedId && "ring-1 ring-brand",
                      )}
                    >
                      <div className="flex items-start justify-between">
                        <button
                          type="button"
                          onClick={() => onSelect(r.id)}
                          className="whitespace-nowrap text-mini font-bold text-ink after:absolute after:inset-0 after:rounded-panel focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-brand"
                        >
                          {r.reference}
                        </button>
                        <span className="-mr-2 -mt-1">
                          <CaseMenu item={r} />
                        </span>
                      </div>
                      <p className="mt-1 text-mini leading-3.5 text-ink">{r.subject}</p>
                      <p className="mt-2 flex items-center gap-1.5 text-micro font-bold text-ink-soft">
                        <span aria-hidden="true" className="grid size-4.75 shrink-0 place-items-center rounded-full bg-brand text-[8px] font-normal text-white">
                          {r.clientInitials}
                        </span>
                        <span className="truncate">{r.clientName}</span>
                      </p>
                    </li>
                  ))}
                </ul>
              </section>
            </Fragment>
          );
        })}
      </div>
    </div>
  );
}
