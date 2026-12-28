"use client";

import { useState } from "react";
import { BuildPassIcon, CaretDownIcon, KanbanIcon, ListIcon, TimelineIcon } from "@/components/icons";
import { Dropdown, DropdownItem } from "@/components/ui/dropdown";
import AdvisorPanel from "@/features/conseiller-ai/advisor-panel";
import { CASES_ADVISOR } from "@/features/conseiller-ai/data";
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
  const { data, isLoading, isError, error } = useCases();

  const start = periodStart(period);
  const items: ReclamationDTO[] = (data ?? []).filter((r) => !start || new Date(r.createdAt) >= start);
  const selected =
    data?.find((r) => r.id === selectedId) ?? items.find((r) => r.status === "INTERVENTION") ?? items[0];
  const viewProps = { items, selectedId: selected?.id, onSelect: select };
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
      {wide ? null : <AdvisorPanel script={CASES_ADVISOR} tallSuggestions className="min-h-80 lg:max-2xl:order-2 2xl:min-h-143.5" />}

      <section className={cn("flex min-w-0 flex-col rounded-panel bg-surface px-4 pb-4 pt-4 2xl:px-6.5", !wide && "lg:max-2xl:col-span-2")}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-1.5 text-sm font-bold text-ink">
            <BuildPassIcon className="size-6" />
            Suivi du traitement des cas
          </h2>
          <div className="flex items-center gap-3">
            <Dropdown
              triggerClassName="flex h-7 items-center gap-1 rounded-chip bg-card px-3 text-xs text-brand shadow-card transition-colors hover:bg-brand-soft"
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
                    "grid size-6.25 place-items-center rounded-chip transition-colors focus-visible:outline-2 focus-visible:outline-brand",
                    view === value ? "bg-brand/20 text-brand" : "bg-card text-ink shadow-card hover:bg-brand-soft",
                  )}
                >
                  <Icon className="size-5.25" />
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-5 flex min-h-0 flex-1 flex-col">
          {isLoading ? <p className="py-10 text-center text-sm text-muted">Chargement des cases…</p> : null}
          {isError ? <p className="py-10 text-center text-sm text-danger">{(error as Error).message}</p> : null}
          {data && items.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted">Aucun case sur cette période.</p>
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

      <div className={cn("min-w-0", !wide && "lg:max-2xl:order-3")}>
        <ComplaintDetailLive selected={selected} showActions={wide} />
      </div>
    </div>
  );
}
