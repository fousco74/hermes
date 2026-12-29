"use client";

import { useRef, useState } from "react";
import { BuildPassIcon, CaretDownIcon, KanbanIcon, ListIcon, SearchLineIcon, TimelineIcon } from "@/components/icons";
import { Dropdown, DropdownItem } from "@/components/ui/dropdown";
import AdvisorPanel from "@/features/conseiller-ai/advisor-panel";
import { CASES_ADVISOR } from "@/features/conseiller-ai/data";
import { normalizeText } from "@/lib/text";
import { cn } from "@/lib/utils";
import { useReclamationStore, type CaseView } from "@/stores/reclamation-store";
import type { ReclamationDTO } from "@/types/api";
import { useCases } from "../hooks/use-cases";
import type { IconComponent } from "../types";
import CaseKanban from "./case-kanban";
import CaseList from "./case-list";
import CaseTimeline from "./case-timeline";
import ComplaintDetailLive from "./complaint-detail-live";

type Period = "tout" | "jour" | "semaine" | "mois";

const PERIODS: { value: Period; label: string }[] = [
  { value: "tout", label: "Toutes les périodes" },
  { value: "jour", label: "Aujourd'hui" },
  { value: "semaine", label: "Cette semaine" },
  { value: "mois", label: "Ce mois-ci" },
];

const VIEWS: { value: CaseView; label: string; icon: IconComponent }[] = [
  { value: "kanban", label: "Kanban", icon: KanbanIcon },
  { value: "chronologie", label: "Chronologie", icon: TimelineIcon },
  { value: "liste", label: "Liste", icon: ListIcon },
];

function periodStart(period: Period): Date | null {
  if (period === "tout") return null;
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  if (period === "semaine") d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); // lundi
  if (period === "mois") d.setDate(1);
  return d;
}

/** Suivi des cases : conseiller AI, liste / Kanban / chronologie et détail du case sélectionné. */
export default function CaseBoardLive() {
  const { selectedId, select, view, setView } = useReclamationStore();
  const [period, setPeriod] = useState<Period>("tout");
  const [search, setSearch] = useState("");
  const { data, isLoading, isError, error } = useCases();

  const start = periodStart(period);
  const query = normalizeText(search);
  const items: ReclamationDTO[] = (data ?? []).filter(
    (r) =>
      (!start || new Date(r.createdAt) >= start) &&
      (!query || normalizeText(`${r.reference} ${r.subject} ${r.clientName} ${r.clientPhone}`).includes(query)),
  );
  const selected =
    data?.find((r) => r.id === selectedId) ?? items.find((r) => r.status === "INTERVENTION") ?? items[0];
  const listRef = useRef<HTMLElement>(null);
  const detailRef = useRef<HTMLDivElement>(null);
  const onSelect = (id: string) => {
    select(id);
    // Quand le détail est sous la liste (écrans étroits), on l'amène à l'écran.
    const list = listRef.current?.getBoundingClientRect();
    const detail = detailRef.current?.getBoundingClientRect();
    if (list && detail && detail.top >= list.bottom) {
      detailRef.current?.scrollIntoView({ block: "start", behavior: "smooth" });
    }
  };
  const viewProps = { items, selectedId: selected?.id, onSelect };
  const wide = view === "kanban";

  return (
    <div
      className={cn(
        "grid grid-cols-1 gap-2.5",
        wide
          ? "xl:grid-cols-[minmax(0,985fr)_minmax(0,346fr)]"
          : "lg:grid-cols-2 2xl:grid-cols-[minmax(0,313fr)_minmax(0,660fr)_minmax(0,346fr)]",
      )}
    >
      {/* Le Kanban occupe aussi la colonne du conseiller : ses cinq colonnes n'y tiendraient pas sinon. */}
      {wide ? null : <AdvisorPanel script={CASES_ADVISOR} tallSuggestions className="min-h-80 max-2xl:order-3 2xl:min-h-143.5" />}

      <section ref={listRef} className={cn("flex min-w-0 flex-col rounded-panel bg-surface px-3 sm:px-4 pb-4 pt-4 2xl:px-6.5", !wide && "lg:max-2xl:col-span-2")}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-1.5 text-sm font-bold text-ink">
            <BuildPassIcon className="size-6" />
            Suivi du traitement des cas
          </h2>
          <div className="flex items-center gap-3">
            <Dropdown
              triggerClassName="flex h-7 items-center gap-1 whitespace-nowrap rounded-chip pointer-coarse:h-9 bg-card px-3 text-xs text-brand shadow-card transition-colors hover:bg-brand-soft"
              trigger={
                <>
                  {PERIODS.find((p) => p.value === period)?.label}
                  <CaretDownIcon className="size-4" />
                </>
              }
            >
              {(close) =>
                PERIODS.map((p) => (
                  <DropdownItem
                    key={p.value}
                    selected={p.value === period}
                    onSelect={() => {
                      setPeriod(p.value);
                      close();
                    }}
                  >
                    {p.label}
                  </DropdownItem>
                ))
              }
            </Dropdown>
            <div role="group" aria-label="Changer de vue" className="flex items-center gap-1.5">
              <span className="mr-1 hidden text-sm text-ink 2xl:inline">Changer de vue:</span>
              {VIEWS.map(({ value, label, icon: Icon }) => (
                <button
                  key={value}
                  type="button"
                  title={label}
                  aria-label={label}
                  aria-pressed={view === value}
                  onClick={() => setView(value)}
                  className={cn(
                    "grid size-6.25 place-items-center rounded-chip transition-colors pointer-coarse:size-9 focus-visible:outline-2 focus-visible:outline-brand",
                    view === value ? "bg-brand/20 text-brand" : "bg-card text-ink shadow-card hover:bg-brand-soft",
                  )}
                >
                  <Icon className="size-5.25" />
                </button>
              ))}
            </div>
          </div>
        </div>

        <label className="mt-3 flex h-8.75 items-center gap-2 rounded-field bg-card px-3 shadow-field focus-within:ring-2 focus-within:ring-brand/40 pointer-coarse:h-11">
          <SearchLineIcon aria-hidden="true" className="size-4 shrink-0 text-muted-soft" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher une référence, un motif, un client…"
            aria-label="Rechercher un case"
            className="w-full min-w-0 bg-transparent text-sm text-ink outline-none placeholder:text-subtle"
          />
        </label>

        <div className="mt-4 flex min-h-0 flex-1 flex-col">
          {isLoading ? <p className="py-10 text-center text-sm text-muted">Chargement des cases…</p> : null}
          {isError ? <p className="py-10 text-center text-sm text-danger">{(error as Error).message}</p> : null}
          {data && items.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted">Aucun case ne correspond à cette période et à cette recherche.</p>
          ) : null}
          {items.length > 0 ? (
            <>
              {view === "liste" ? <CaseList {...viewProps} /> : null}
              {view === "kanban" ? <CaseKanban {...viewProps} /> : null}
              {view === "chronologie" ? <CaseTimeline {...viewProps} /> : null}
            </>
          ) : null}
        </div>
      </section>

      <div ref={detailRef} className={cn("min-w-0 scroll-mt-36 md:scroll-mt-28", !wide && "max-2xl:order-2")}>
        <ComplaintDetailLive selected={selected} showActions={wide} />
      </div>
    </div>
  );
}
