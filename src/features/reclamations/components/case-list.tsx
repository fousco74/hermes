"use client";

import { ComplaintIcon } from "@/components/icons";
import { Gauge } from "@/components/ui/gauge";
import { Pagination, usePagination } from "@/components/ui/pagination";
import { cn } from "@/lib/utils";
import type { ReclamationDTO } from "@/types/api";
import CaseMenu from "./case-menu";
import { CaseStatusBadge, slaTone } from "./case-status";

const PAGE_SIZE = 6;
/** Colonnes du tableau, dès que le panneau est assez large (sinon chaque ligne devient une carte). */
const COLUMNS = "@[35rem]:grid-cols-[34px_minmax(150px,1.4fr)_minmax(100px,1fr)_64px_92px_24px] items-center gap-x-3";
/** Remet une cellule placée à la main dans l'ordre du tableau. */
const IN_TABLE = "@[35rem]:col-auto @[35rem]:row-auto";

/** Vue liste des cases. */
export default function CaseList({
  items,
  selectedId,
  onSelect,
}: {
  items: ReclamationDTO[];
  selectedId: string | undefined;
  onSelect: (id: string) => void;
}) {
  const { page, pageCount, setPage, pageItems } = usePagination(items, PAGE_SIZE);
  return (
    <>
      <div className="@container min-w-0 flex-1">
        <div role="table" aria-label="Cases">
          <div role="row" className={cn(COLUMNS, "hidden px-4 text-xs font-bold text-muted @[35rem]:grid")}>
            <span />
            <span role="columnheader">Réclamations</span>
            <span role="columnheader">Motif</span>
            <span role="columnheader" className="text-center">SLA</span>
            <span role="columnheader" className="text-center">Statut</span>
            <span />
          </div>
          <div role="rowgroup" className="mt-2.5 space-y-1.5">
            {pageItems.map((r) => (
              <div
                key={r.id}
                role="row"
                className={cn(
                  COLUMNS,
                  "relative grid min-h-16.75 grid-cols-[34px_minmax(0,1fr)_auto] gap-y-2 rounded-field bg-card px-3 py-3 shadow-card transition-shadow @[35rem]:px-4 @[35rem]:py-0",
                  r.id === selectedId && "ring-1 ring-brand",
                )}
              >
                <span className="grid size-8.5 place-items-center rounded-full bg-danger-soft text-danger">
                  <ComplaintIcon className="size-5" />
                </span>
                <div role="cell" className="min-w-0">
                  <button
                    type="button"
                    onClick={() => onSelect(r.id)}
                    className="text-xs font-bold text-ink after:absolute after:inset-0 after:rounded-field focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-brand"
                  >
                    {r.reference}
                  </button>
                  <p className="mt-1 truncate text-micro text-muted-soft">{r.createdAtLabel}</p>
                </div>
                <p role="cell" className={cn("col-span-2 col-start-2 row-start-2 line-clamp-2 text-mini leading-3.5 text-ink", IN_TABLE)}>{r.subject}</p>
                <div role="cell" className={cn("col-start-2 row-start-3", IN_TABLE)}>
                  <Gauge
                    value={r.slaPercent}
                    tone={slaTone(r.status, r.slaPercent)}
                    label={`SLA restant de ${r.reference}`}
                    className="h-1.25 w-15.75"
                  />
                </div>
                <div role="cell" className={cn("col-start-3 row-start-3 flex justify-end @[35rem]:justify-center", IN_TABLE)}>
                  <CaseStatusBadge status={r.status} />
                </div>
                <div role="cell" className={cn("col-start-3 row-start-1 flex justify-end", IN_TABLE)}>
                  <CaseMenu item={r} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <Pagination page={page} pageCount={pageCount} onChange={setPage} className="mt-4 justify-end" />
    </>
  );
}
