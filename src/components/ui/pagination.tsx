"use client";

import { useState } from "react";
import { CaretDownIcon } from "@/components/icons";
import { cn } from "@/lib/utils";

const CELL =
  "grid size-5.5 place-items-center rounded-chip text-xs transition-colors pointer-coarse:size-9 focus-visible:outline-2 focus-visible:outline-brand";

/** Découpe une liste en pages ; la page courante reste valide quand la liste raccourcit. */
export function usePagination<T>(items: T[], pageSize: number) {
  const [wanted, setPage] = useState(1);
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
  const page = Math.min(wanted, pageCount);
  return { page, pageCount, setPage, pageItems: items.slice((page - 1) * pageSize, page * pageSize) };
}

export function Pagination({
  page,
  pageCount,
  onChange,
  className,
}: {
  page: number;
  pageCount: number;
  onChange: (page: number) => void;
  className?: string;
}) {
  // Fenêtre de trois pages autour de la page courante, comme dans la maquette.
  const first = Math.max(1, Math.min(page - 1, pageCount - 2));
  const pages = Array.from({ length: Math.min(3, pageCount) }, (_, i) => first + i);

  return (
    <nav aria-label="Pagination" className={cn("flex items-center gap-1.25", className)}>
      <button
        type="button"
        aria-label="Page précédente"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
        className={cn(CELL, "bg-card text-ink shadow-card hover:bg-surface disabled:text-placeholder")}
      >
        <CaretDownIcon className="size-4 rotate-90" />
      </button>
      {pages.map((p) => (
        <button
          key={p}
          type="button"
          aria-label={`Page ${p}`}
          aria-current={p === page ? "page" : undefined}
          onClick={() => onChange(p)}
          className={cn(CELL, "shadow-card", p === page ? "bg-brand-active text-white" : "bg-card text-ink hover:bg-surface")}
        >
          {p}
        </button>
      ))}
      <button
        type="button"
        aria-label="Page suivante"
        disabled={page >= pageCount}
        onClick={() => onChange(page + 1)}
        className={cn(CELL, "bg-card text-ink shadow-card hover:bg-surface disabled:text-placeholder")}
      >
        <CaretDownIcon className="size-4 -rotate-90" />
      </button>
    </nav>
  );
}
