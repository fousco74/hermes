"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowRightIcon } from "@/components/icons";
import { createColumns, DataTable, type DataColumn } from "@/components/ui/data-table";
import { getJSON } from "@/lib/api";
import type { ClientSummaryDTO } from "@/types/api";

const EMPTY: ClientSummaryDTO[] = [];

const column = createColumns<ClientSummaryDTO>();
const COLUMNS: DataColumn<ClientSummaryDTO>[] = [
  column.accessor("name", {
    meta: { label: "Client", primary: true },
    cell: ({ row, getValue }) => (
      <span className="flex min-w-0 items-center gap-2.5 font-bold text-ink">
        <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-brand text-xs font-normal text-white">{row.original.initials}</span>
        <span className="truncate">{getValue()}</span>
      </span>
    ),
  }),
  column.accessor("phone", { meta: { label: "Téléphone" }, cell: (c) => <span className="whitespace-nowrap">{c.getValue()}</span> }),
  column.accessor("email", { meta: { label: "E-mail" }, cell: (c) => <span className="min-w-0 break-all">{c.getValue()}</span> }),
  column.accessor("clientCode", { meta: { label: "ID client" } }),
  column.display({
    id: "ouvrir",
    enableSorting: false,
    meta: { label: "Fiche", align: "end" },
    cell: ({ row }) => (
      <Link
        href={`/vue-360/${row.original.id}`}
        aria-label={`Ouvrir la vue 360° de ${row.original.name}`}
        className="inline-flex h-7 items-center gap-1 whitespace-nowrap rounded-chip px-2 text-xs text-brand shadow-card transition-colors hover:bg-brand-soft pointer-coarse:h-9"
      >
        Ouvrir <ArrowRightIcon className="size-3.5" />
      </Link>
    ),
  }),
];

/** Premiers clients par ordre alphabétique ; la recherche au-dessus interroge toute la base. */
export default function ClientDirectory() {
  const { data = EMPTY, isLoading, isError, error } = useQuery({
    queryKey: ["clients", ""],
    queryFn: () => getJSON<ClientSummaryDTO[]>("/api/clients"),
  });
  return (
    <DataTable
      title="Aperçu des clients"
      data={data}
      columns={COLUMNS}
      searchPlaceholder="Filtrer cette liste"
      isLoading={isLoading}
      error={isError ? (error as Error).message : undefined}
      emptyLabel="Aucun client."
    />
  );
}
