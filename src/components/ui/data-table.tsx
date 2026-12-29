"use client";

import type { ReactNode } from "react";
import {
  columnFilteringFeature,
  createColumnHelper,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  globalFilteringFeature,
  metaHelper,
  rowPaginationFeature,
  rowSortingFeature,
  tableFeatures,
  useTable,
  type ColumnDef,
  type RowData,
  type SortingState,
} from "@tanstack/react-table";
import { CaretDownIcon, FileExportIcon, SearchLineIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Pagination } from "@/components/ui/pagination";
import { Card } from "@/components/ui/panel";
import { downloadCsv } from "@/lib/csv";
import { normalizeText } from "@/lib/text";
import { cn } from "@/lib/utils";

interface ColumnMeta {
  /** Libellé de la colonne (en-tête, carte mobile, export). */
  label: string;
  align?: "end";
  /** Titre de la carte sur petit écran : affiché sans libellé. */
  primary?: boolean;
}

const features = tableFeatures({
  columnFilteringFeature,
  globalFilteringFeature,
  filteredRowModel: createFilteredRowModel(),
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  rowPaginationFeature,
  paginatedRowModel: createPaginatedRowModel(),
  columnMeta: metaHelper<ColumnMeta>(),
});

type Features = typeof features;
// `any` : chaque colonne a son propre type de valeur, garanti par `createColumns`.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type DataColumn<T extends RowData> = ColumnDef<Features, T, any>;

/** Constructeur de colonnes typé ; à appeler hors du composant pour garder des colonnes stables. */
export const createColumns = <T extends RowData>() => createColumnHelper<Features, T>();

const compare = (a: unknown, b: unknown) =>
  typeof a === "number" && typeof b === "number" ? a - b : String(a ?? "").localeCompare(String(b ?? ""), "fr", { numeric: true });

/**
 * Tableau de données (TanStack Table) : recherche, tri, pagination et export CSV.
 * Sous 608 px de large, chaque ligne devient une carte. `data` et `columns` doivent être stables.
 */
export function DataTable<T extends RowData>({
  title,
  data,
  columns,
  exportName,
  onExport,
  searchPlaceholder = "Rechercher",
  initialSorting = [],
  pageSize = 8,
  filters,
  isLoading = false,
  error,
  emptyLabel = "Aucun résultat.",
  className,
}: {
  title: string;
  data: T[];
  columns: DataColumn<T>[];
  /** Nom du fichier CSV ; sans lui, pas de bouton d'export. */
  exportName?: string;
  /** Appelé après chaque export (ex. pour le tracer). */
  onExport?: () => void;
  searchPlaceholder?: string;
  initialSorting?: SortingState;
  pageSize?: number;
  /** Filtres propres à la page, placés sous le titre. */
  filters?: ReactNode;
  isLoading?: boolean;
  error?: string;
  emptyLabel?: string;
  className?: string;
}) {
  const table = useTable({
    features,
    columns,
    data,
    initialState: { sorting: initialSorting, pagination: { pageIndex: 0, pageSize } },
    globalFilterFn: (row, columnId, value) => normalizeText(String(row.getValue(columnId) ?? "")).includes(normalizeText(String(value))),
    getColumnCanGlobalFilter: (column) => Boolean(column.accessorFn),
    defaultColumn: { sortFn: (a, b, id) => compare(a.getValue(id), b.getValue(id)) },
  });
  const rows = table.getRowModel().rows;
  const matching = table.getPrePaginatedRowModel().rows;
  const headers = table.getHeaderGroups()[0]?.headers ?? [];
  const sorting = table.state.sorting[0];
  const metaOf = (column: { columnDef: { meta?: ColumnMeta } }) => column.columnDef.meta;

  const exportCsv = () => {
    const exported = headers.filter((h) => h.column.accessorFn);
    downloadCsv(
      exportName ?? "export",
      exported.map((h) => metaOf(h.column)?.label ?? h.id),
      matching.map((row) =>
        exported.map((h) => {
          const value: unknown = row.getValue(h.id);
          return typeof value === "number" ? value : String(value ?? "");
        }),
      ),
    );
    onExport?.();
  };

  return (
    <Card aria-label={title} className={cn("@container min-w-0 p-4 sm:p-5", className)}>
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="mr-auto flex items-center gap-2.5 text-sm font-bold text-ink">
          {title}
          <span className="grid h-6.25 min-w-8.75 place-items-center rounded-chip bg-brand-soft px-2 text-xs text-brand shadow-card">{matching.length}</span>
        </h2>
        <label className="flex h-8.75 min-w-0 grow items-center gap-2 rounded-field bg-surface px-3 shadow-field focus-within:ring-2 focus-within:ring-brand/40 pointer-coarse:h-11 sm:max-w-72">
          <SearchLineIcon aria-hidden="true" className="size-4 shrink-0 text-muted-soft" />
          <input
            type="search"
            value={String(table.state.globalFilter ?? "")}
            onChange={(e) => table.setGlobalFilter(e.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            className="w-full min-w-0 bg-transparent text-sm text-ink outline-none placeholder:text-subtle"
          />
        </label>
        {exportName ? (
          <Button variant="light" onClick={exportCsv} disabled={matching.length === 0}>
            <FileExportIcon className="size-4" />
            CSV
          </Button>
        ) : null}
      </div>
      {filters ? <div className="mt-4">{filters}</div> : null}

      {/* Les en-têtes cliquables sont masqués en mode carte : le tri passe par cette liste. */}
      <label className="mt-3 flex items-center gap-2 text-xs text-muted @min-[38rem]:hidden">
        Trier par
        <select
          value={sorting ? `${sorting.id}:${sorting.desc ? "desc" : "asc"}` : ""}
          onChange={(e) => {
            const [id, direction] = e.target.value.split(":");
            table.setSorting(id ? [{ id, desc: direction === "desc" }] : []);
          }}
          className="h-9 min-w-0 flex-1 rounded-field bg-surface px-2 text-sm text-ink"
        >
          <option value="">Ordre par défaut</option>
          {headers
            .filter((h) => h.column.getCanSort())
            .flatMap((h) => [
              <option key={`${h.id}-asc`} value={`${h.id}:asc`}>{metaOf(h.column)?.label} (croissant)</option>,
              <option key={`${h.id}-desc`} value={`${h.id}:desc`}>{metaOf(h.column)?.label} (décroissant)</option>,
            ])}
        </select>
      </label>

      <table className="mt-3 block w-full border-collapse text-xs @min-[38rem]:table">
        <thead className="hidden @min-[38rem]:table-header-group">
          <tr className="border-b border-line text-left text-ink">
            {headers.map((header) => {
              const meta = metaOf(header.column);
              const sorted = header.column.getIsSorted();
              return (
                <th
                  key={header.id}
                  aria-sort={sorted === "asc" ? "ascending" : sorted === "desc" ? "descending" : undefined}
                  className={cn("px-2 py-2.5 font-bold", meta?.align === "end" && "text-right")}
                >
                  {header.column.getCanSort() ? (
                    <button
                      type="button"
                      onClick={header.column.getToggleSortingHandler()}
                      className="inline-flex items-center gap-0.5 font-bold hover:text-brand focus-visible:outline-2 focus-visible:outline-brand"
                    >
                      {meta?.label}
                      <CaretDownIcon aria-hidden="true" className={cn("size-3.5", sorted ? "text-brand" : "text-placeholder", sorted === "asc" && "rotate-180")} />
                    </button>
                  ) : (
                    <span className="sr-only">{meta?.label}</span>
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody className="grid gap-2.5 @md:grid-cols-2 @min-[38rem]:table-row-group">
          {rows.map((row) => (
            <tr key={row.id} className="block rounded-field p-3 shadow-card @min-[38rem]:table-row @min-[38rem]:rounded-none @min-[38rem]:border-b @min-[38rem]:border-line @min-[38rem]:shadow-none @min-[38rem]:last:border-b-0 @min-[38rem]:hover:bg-row">
              {row.getAllCells().map((cell) => {
                const meta = metaOf(cell.column);
                return (
                  <td
                    key={cell.id}
                    className={cn(
                      "flex min-w-0 items-center justify-between gap-4 text-muted @min-[38rem]:table-cell @min-[38rem]:px-2 @min-[38rem]:py-2.5",
                      meta?.primary ? "pb-1.5 text-ink" : "py-1 text-right @min-[38rem]:text-left",
                      meta?.align === "end" && "tabular-nums @min-[38rem]:text-right",
                    )}
                  >
                    {meta?.primary ? null : <span aria-hidden="true" className="shrink-0 text-muted-soft @min-[38rem]:hidden">{meta?.label}</span>}
                    <table.FlexRender cell={cell} />
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>

      {isLoading ? <p className="py-10 text-center text-sm text-muted">Chargement…</p> : null}
      {error ? <p className="py-10 text-center text-sm text-danger">{error}</p> : null}
      {!isLoading && !error && rows.length === 0 ? <p className="py-10 text-center text-sm text-muted">{emptyLabel}</p> : null}

      {table.getPageCount() > 1 ? (
        <Pagination page={table.state.pagination.pageIndex + 1} pageCount={table.getPageCount()} onChange={(p) => table.setPageIndex(p - 1)} className="mt-4 justify-end" />
      ) : null}
    </Card>
  );
}
