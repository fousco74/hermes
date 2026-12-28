"use client";

import { Fragment, useState } from "react";
import { cn } from "@/lib/utils";
import {
  ArrowRightIcon,
  CaretDownIcon,
  KanbanIcon,
  ListIcon,
  TimelineIcon,
} from "@/components/icons";
import type { CaseColumn } from "../types";
import CaseCardItem from "./case-card";

const VIEWS = [
  { id: "kanban", icon: KanbanIcon },
  { id: "timeline", icon: TimelineIcon },
  { id: "list", icon: ListIcon },
] as const;

type View = (typeof VIEWS)[number]["id"];

export default function CaseBoard({ columns }: { columns: CaseColumn[] }) {
  const [view, setView] = useState<View>("kanban");

  return (
    <section className="rounded-panel bg-card p-6 shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-sm font-bold text-ink">Suivi du traitement des cas</h2>

        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            className="flex items-center gap-2 rounded-chip px-3 py-1.5 text-xs text-brand shadow-card"
          >
            Aujourd&apos;hui
            <CaretDownIcon className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-2">
            <span className="text-sm text-ink">Changer de vue&nbsp;:</span>
            {VIEWS.map(({ id, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setView(id)}
                aria-pressed={view === id}
                aria-label={id}
                className={cn(
                  "grid h-[25px] w-[25px] place-items-center rounded-chip shadow-card transition-colors",
                  view === id ? "bg-brand text-white" : "bg-card text-ink hover:bg-brand-soft",
                )}
              >
                <Icon className="h-[18px] w-[18px]" />
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 overflow-x-auto pb-2">
        <div className="flex min-w-[820px] items-stretch gap-2">
          {columns.map((column, index) => (
            <Fragment key={column.id}>
              {index > 0 ? (
                <div className="flex w-5 shrink-0 justify-center pt-1.5">
                  <span className="grid h-[19px] w-[19px] shrink-0 place-items-center rounded-full bg-info-arrow text-white">
                    <ArrowRightIcon className="h-3 w-3" />
                  </span>
                </div>
              ) : null}

              <div className="flex flex-1 flex-col rounded-panel bg-board p-2.5 shadow-card">
                <p className="px-1 pb-3 pt-1 text-xs text-ink">
                  {column.title}{" "}
                  <span className="text-muted-soft">({column.cards.length})</span>
                </p>
                <div className="space-y-3">
                  {column.cards.map((card) => (
                    <CaseCardItem key={card.id} card={card} cardClass={column.cardClass} />
                  ))}
                </div>
              </div>
            </Fragment>
          ))}
        </div>
      </div>
    </section>
  );
}
