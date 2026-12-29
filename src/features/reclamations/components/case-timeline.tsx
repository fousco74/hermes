"use client";

import { formatDateFr } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ReclamationDTO } from "@/types/api";
import CaseMenu from "./case-menu";
import { CaseStatusBadge } from "./case-status";

/** Vue chronologique : cases regroupés par date de création, du plus récent au plus ancien. */
export default function CaseTimeline({
  items,
  selectedId,
  onSelect,
}: {
  items: ReclamationDTO[];
  selectedId: string | undefined;
  onSelect: (id: string) => void;
}) {
  const groups = new Map<string, ReclamationDTO[]>();
  for (const r of [...items].sort((a, b) => b.createdAt.localeCompare(a.createdAt))) {
    const day = formatDateFr(new Date(r.createdAt));
    groups.set(day, [...(groups.get(day) ?? []), r]);
  }

  return (
    <ol className="flex-1 space-y-4 border-l border-line pl-5">
      {[...groups].map(([day, list]) => (
        <li key={day} className="relative before:absolute before:-left-6.25 before:top-1 before:size-2.5 before:rounded-full before:bg-brand">
          <h3 className="text-xs font-bold text-ink">{day}</h3>
          <ul className="mt-2 space-y-1.5">
            {list.map((r) => (
              <li
                key={r.id}
                className={cn(
                  "relative flex min-h-12 flex-wrap items-center gap-x-3 gap-y-1 rounded-field bg-card px-3 py-2 shadow-card sm:flex-nowrap sm:px-4 sm:py-0",
                  r.id === selectedId && "ring-1 ring-brand",
                )}
              >
                <button
                  type="button"
                  onClick={() => onSelect(r.id)}
                  className="whitespace-nowrap text-xs font-bold text-ink after:absolute after:inset-0 after:rounded-field focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-brand"
                >
                  {r.reference}
                </button>
                <span className="order-last min-w-0 basis-full truncate text-mini text-muted sm:order-none sm:flex-1 sm:basis-0">
                  {r.subject} · {r.clientName}
                </span>
                <span className="ml-auto sm:ml-0">
                  <CaseStatusBadge status={r.status} />
                </span>
                <CaseMenu item={r} />
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  );
}
