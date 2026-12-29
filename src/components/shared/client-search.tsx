"use client";

import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { getJSON } from "@/lib/api";
import { SearchBrandIcon, SearchLineIcon } from "@/components/icons";
import { cn } from "@/lib/utils";
import type { ClientSummaryDTO } from "@/types/api";

export default function ClientSearch({
  placeholder = "Rechercher un client (nom, téléphone, email…)",
  onSelect,
  autoFocus = false,
  id,
  variant = "field",
  leading,
  searchField,
}: {
  placeholder?: string;
  /** Si fourni, appelé au lieu de naviguer vers la Vue 360°. */
  onSelect?: (client: ClientSummaryDTO) => void;
  autoFocus?: boolean;
  id?: string;
  /** header : grand champ blanc de l'en-tête, loupe orange à droite. */
  variant?: "field" | "header";
  /** Contenu placé avant le champ (sélecteur de type de recherche). */
  leading?: ReactNode;
  /** Limite les résultats à ceux dont ce champ contient la saisie (espaces et casse ignorés). */
  searchField?: (client: ClientSummaryDTO) => string;
}) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);

  const { data, isFetching } = useQuery({
    queryKey: ["clients", q],
    queryFn: () => getJSON<ClientSummaryDTO[]>(`/api/clients?q=${encodeURIComponent(q)}`),
    enabled: open && q.length > 0,
  });

  const normalize = (value: string) => value.toLowerCase().replaceAll(/\s/g, "");
  const results = searchField
    ? data?.filter((client) => normalize(searchField(client)).includes(normalize(q)))
    : data;

  const handleSelect = (client: ClientSummaryDTO) => {
    setOpen(false);
    setQ("");
    if (onSelect) onSelect(client);
    else router.push(`/vue-360/${client.id}`);
  };

  return (
    <div
      className={cn("relative", variant === "header" && "w-full")}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") setOpen(false);
      }}
    >
      <div
        className={cn(
          "flex items-center shadow-field focus-within:ring-2 focus-within:ring-brand/40",
          variant === "header" ? "h-13 gap-3 rounded-panel bg-card pl-2 pr-4 md:h-15 md:pl-3 md:pr-4.5" : "h-8.75 gap-2 rounded-field bg-surface px-3",
        )}
      >
        {leading}
        {variant === "field" ? <SearchLineIcon className="size-4 shrink-0 text-muted-soft" /> : null}
        <input
          id={id}
          value={q}
          autoFocus={autoFocus}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder={placeholder}
          aria-label={variant === "header" ? placeholder : undefined}
          autoComplete="off"
          className={cn(
            "w-full min-w-0 bg-transparent text-sm text-ink outline-none",
            variant === "header" ? "placeholder:text-placeholder" : "placeholder:text-subtle",
          )}
        />
        {variant === "header" ? <SearchBrandIcon aria-hidden="true" className="size-5 shrink-0 text-brand" /> : null}
      </div>

      {open && q.length > 0 ? (
        <ul className="absolute z-30 mt-2 max-h-72 w-full overflow-auto rounded-field bg-card p-1 shadow-popover">
          {isFetching ? <li className="px-3 py-2 text-sm text-muted-soft">Recherche…</li> : null}
          {!isFetching && results && results.length === 0 ? (
            <li className="px-3 py-2 text-sm text-muted-soft">Aucun client trouvé</li>
          ) : null}
          {results?.map((client) => (
            <li key={client.id}>
              <button
                type="button"
                onClick={() => handleSelect(client)}
                className="flex w-full items-center gap-3 rounded-chip px-3 py-2 text-left transition-colors hover:bg-brand-soft"
              >
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand text-xs text-white">
                  {client.initials}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-bold text-ink">{client.name}</span>
                  <span className="block truncate text-xs text-muted-soft">
                    {client.phone} · {client.clientCode}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
