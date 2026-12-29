"use client";

import { useEffect, useState } from "react";
import { ChevronDownIcon } from "@/components/icons";
import ClientSearch from "@/components/shared/client-search";
import { Dropdown, DropdownItem } from "@/components/ui/dropdown";
import type { ClientSummaryDTO } from "@/types/api";

type Mode = "numero" | "nom" | "id" | "email";

const MODES: { value: Mode; label: string; short: string; field: (c: ClientSummaryDTO) => string }[] = [
  { value: "numero", label: "Recherche par numéro", short: "Numéro", field: (c) => c.phone },
  { value: "nom", label: "Recherche par nom", short: "Nom", field: (c) => c.name },
  { value: "id", label: "Recherche par ID client", short: "ID client", field: (c) => c.clientCode },
  { value: "email", label: "Recherche par e-mail", short: "E-mail", field: (c) => c.email },
];

export const HEADER_SEARCH_ID = "header-client-search";

/** Recherche client permanente (C1-EF-07) ; Ctrl+K y place le curseur. */
export default function HeaderSearch() {
  const [mode, setMode] = useState<Mode>("numero");
  const current = MODES.find((m) => m.value === mode) ?? MODES[0];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        document.getElementById(HEADER_SEARCH_ID)?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <ClientSearch
      id={HEADER_SEARCH_ID}
      variant="header"
      placeholder="Rechercher un client"
      searchField={current.field}
      leading={
        <Dropdown
          align="start"
          triggerClassName="flex h-8.75 items-center justify-center gap-1.5 whitespace-nowrap rounded-field bg-surface px-3 text-sm text-brand lg:w-47.75 lg:px-0 transition-colors hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-brand"
          trigger={
            <>
              <span className="lg:hidden">{current.short}</span>
              <span className="hidden lg:inline">{current.label}</span>
              <ChevronDownIcon className="size-4" />
            </>
          }
        >
          {(close) =>
            MODES.map((m) => (
              <DropdownItem
                key={m.value}
                selected={m.value === mode}
                onSelect={() => {
                  setMode(m.value);
                  close();
                }}
              >
                {m.label}
              </DropdownItem>
            ))
          }
        </Dropdown>
      }
    />
  );
}
