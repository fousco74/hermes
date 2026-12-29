"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BillCheckIcon,
  ClockUserIcon,
  ComplaintIcon,
  ContractIcon,
  FolderCloseIcon,
  SearchBrandIcon,
  SlidersIcon,
  SubscribeIcon,
} from "@/components/icons";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Donut, serieBg } from "@/components/ui/donut";
import { Dropdown, DropdownItem } from "@/components/ui/dropdown";
import { MoreButton } from "@/components/ui/text-link";
import { CaseStatusBadge } from "@/features/reclamations/components/case-status";
import { formatFcfa } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useProfileTabStore } from "@/stores/profile-tab-store";
import { useReclamationStore } from "@/stores/reclamation-store";
import { toast } from "@/stores/toast-store";
import { CONSUMPTION_LINES } from "../account-data";
import type { ActiveService, ClientCase, ConsumptionSlice, IconComponent, Interaction } from "../types";
import { InteractionRow } from "./interactions-card";

type Section = "tout" | "contrats" | "consommation" | "cases" | "historique";

const SECTIONS: { value: Section; label: string }[] = [
  { value: "tout", label: "Tout afficher" },
  { value: "contrats", label: "Contrats et services" },
  { value: "consommation", label: "Consommation mensuelle" },
  { value: "cases", label: "Cases" },
  { value: "historique", label: "Historique des interactions" },
];

function Block({
  icon: Icon,
  title,
  more,
  onMore,
  className,
  children,
}: {
  icon: IconComponent;
  title: string;
  more: string;
  onMore: () => void;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={cn("min-w-0 rounded-panel bg-surface px-4 pb-4 pt-3.5", className)}>
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex min-w-0 items-center gap-1.5 text-sm font-bold text-ink">
          <Icon className="size-5 shrink-0" />
          <span className="truncate">{title}</span>
        </h2>
        <MoreButton onClick={onMore}>{more}</MoreButton>
      </div>
      {children}
    </section>
  );
}

const Empty = () => <p className="py-6 text-center text-xs text-muted-soft">Aucun résultat.</p>;

/** Onglet « Mobile & Internet » de la Vue 360°. */
export default function MobileInternetTab({
  services,
  consumption,
  cases,
  interactions,
}: {
  services: ActiveService[];
  consumption: ConsumptionSlice[];
  cases: ClientCase[];
  interactions: Interaction[];
}) {
  const setView = useProfileTabStore((s) => s.setView);
  const selectCase = useReclamationStore((s) => s.select);
  const [q, setQ] = useState("");
  const [section, setSection] = useState<Section>("tout");

  const query = q.trim().toLowerCase();
  const matches = (...fields: string[]) => !query || fields.some((f) => f.toLowerCase().includes(query));
  const shows = (s: Section) => section === "tout" || section === s;
  const span = section === "tout" ? "" : "lg:col-span-full";

  // La maquette ne présente que les postes Internet et Appels du mobile.
  const slices = consumption.filter((c) => c.label !== "Autres");
  const total = slices.reduce((sum, s) => sum + s.amount, 0);
  const shownServices = services.filter((s) => matches(s.name, s.detail)).slice(0, 3);
  const shownLines = CONSUMPTION_LINES.filter((l) => matches(l.label));
  const shownCases = cases.filter((c) => matches(c.reference, c.subject)).slice(0, 3);
  const shownInteractions = interactions.filter((i) => matches(i.title, i.subtitle)).slice(0, 3);
  const unavailable = (label: string) => toast.info(`${label} : parcours pas encore disponible`);

  return (
    <>
      <div className="flex flex-wrap items-center justify-end gap-2 pr-1">
        <label className="flex h-7.75 min-w-0 flex-1 basis-60 items-center gap-2 rounded-chip border border-line-strong bg-card pl-3 pr-3 focus-within:border-brand pointer-coarse:h-10 sm:max-w-79">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Rechercher"
            aria-label="Rechercher dans le dossier Mobile et Internet"
            className="min-w-0 flex-1 bg-transparent text-caption text-ink outline-none placeholder:text-placeholder"
          />
          <SearchBrandIcon className="size-4.5 text-brand" />
        </label>
        <Dropdown
          triggerLabel="Filtrer les blocs affichés"
          triggerClassName={cn(
            "grid h-7.75 w-8.75 place-items-center pointer-coarse:size-10 rounded-chip border border-line text-brand transition-colors hover:bg-brand-soft",
            section !== "tout" && "bg-brand-soft",
          )}
          trigger={<SlidersIcon className="size-3.75" />}
        >
          {(close) =>
            SECTIONS.map((s) => (
              <DropdownItem
                key={s.value}
                selected={s.value === section}
                onSelect={() => {
                  setSection(s.value);
                  close();
                }}
              >
                {s.label}
              </DropdownItem>
            ))
          }
        </Dropdown>
        <Button variant="outline" size="xl" className="grow sm:grow-0" onClick={() => unavailable("Souscrire")}>
          <SubscribeIcon className="size-5" />
          Souscrire
        </Button>
        <Button variant="outline" size="xl" className="grow sm:grow-0" onClick={() => unavailable("Résilier")}>
          <FolderCloseIcon className="size-5" />
          Résilier
        </Button>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,320fr)_minmax(0,651fr)]">
        {shows("contrats") ? (
          <Block icon={ContractIcon} title="Contrats et services" more="Voir tout" onMore={() => setView("services")} className={span}>
            <ul className="mt-3.5 space-y-1.5">
              {shownServices.map((s) => (
                <li key={s.id} className="flex min-h-10.5 items-center gap-3 rounded-field bg-card px-4 shadow-card">
                  <span className="grid size-6.5 shrink-0 place-items-center rounded-full bg-brand-soft text-brand">
                    <BillCheckIcon className="size-3.5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-bold text-ink">{s.name}</span>
                    <span className="block text-micro text-muted-soft">{s.since}</span>
                  </span>
                  <StatusBadge tone="success">Actif</StatusBadge>
                </li>
              ))}
            </ul>
            {shownServices.length === 0 ? <Empty /> : null}
          </Block>
        ) : null}

        {shows("consommation") ? (
          <Block icon={BillCheckIcon} title="Consommation mensuelle" more="Voir détails" onMore={() => setView("consommation")} className={span}>
            <p className="ml-6.5 text-xs text-muted">Mobile - En FCFA</p>
            <div className="mt-2 flex flex-wrap items-center gap-x-6 gap-y-4 px-2 lg:flex-nowrap">
              <Donut slices={slices} className="size-18.25" />
              <div className="shrink-0">
                <p className="text-title font-bold text-ink">{formatFcfa(total)}</p>
                <ul className="mt-2 space-y-3 text-xs text-muted-soft">
                  {slices.map((s, i) => (
                    <li key={s.id} className="flex items-center gap-2">
                      <span className={cn("size-3", serieBg(i))} />
                      <span className="w-12">{s.label}</span>
                      {formatFcfa(s.amount)}
                    </li>
                  ))}
                </ul>
              </div>
              <ul className="min-w-0 flex-1 basis-52 space-y-2.5 border-line lg:basis-0 text-xs text-muted lg:border-l lg:pl-4">
                {shownLines.map((l) => (
                  <li key={l.id} className="flex justify-between gap-3 before:-mr-2 before:content-['•']">
                    <span className="min-w-0 flex-1">{l.label}</span>
                    <span className="whitespace-nowrap tabular-nums">{formatFcfa(l.amount)}</span>
                  </li>
                ))}
                {shownLines.length === 0 ? <Empty /> : null}
              </ul>
            </div>
          </Block>
        ) : null}
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,517fr)_minmax(0,454fr)]">
        {shows("cases") ? (
          <Block icon={ComplaintIcon} title="Cases" more="Voir tout" onMore={() => setView("cases")} className={span}>
            <ul className="mt-3 space-y-1.25">
              {shownCases.map((c) => (
                <li key={c.id}>
                  <Link
                    href="/cases"
                    onClick={() => selectCase(c.id)}
                    className="flex min-h-10.25 items-center gap-3 rounded-field bg-card px-4 shadow-card transition-colors hover:bg-brand-soft"
                  >
                    <span className="grid size-6.5 shrink-0 place-items-center rounded-full bg-danger-soft text-danger">
                      <ComplaintIcon className="size-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-mini font-bold text-ink">{c.reference}</span>
                      <span className="block truncate text-micro text-muted-soft">{c.createdAt}</span>
                    </span>
                    <CaseStatusBadge status={c.status} />
                    <span className="flex w-9 sm:ml-6 flex-col items-center text-mini leading-none text-success" title="SLA restant">
                      <ClockUserIcon className="size-4" />
                      {c.slaPercent} %
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            {shownCases.length === 0 ? <Empty /> : null}
          </Block>
        ) : null}

        {shows("historique") ? (
          <Block icon={ClockUserIcon} title="Historique des interactions" more="Voir tout" onMore={() => setView("interactions")} className={span}>
            <div className="mt-3 flex flex-col gap-3 px-2">
              {shownInteractions.map((i) => (
                <InteractionRow key={i.id} interaction={i} />
              ))}
            </div>
            {shownInteractions.length === 0 ? <Empty /> : null}
          </Block>
        ) : null}
      </div>
    </>
  );
}
