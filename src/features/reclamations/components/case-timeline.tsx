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
                  "relative flex min-h-12 items-center gap-3 rounded-field bg-card px-4 shadow-card",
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
                <span className="min-w-0 flex-1 truncate text-mini text-muted">
                  {r.subject} · {r.clientName}
                </span>
                <CaseStatusBadge status={r.status} />
                <CaseMenu item={r} />
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  );
}
