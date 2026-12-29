"use client";

import { useQuery } from "@tanstack/react-query";
import { ClipboardIcon, FolderAddIcon, InfoFillIcon, TimeIcon } from "@/components/icons";
import { StatCard } from "@/components/ui/stat-card";
import { getJSON } from "@/lib/api";
import { inProgressCaseCount, openCaseCount, resolvedCaseCount } from "@/lib/case-stats";
import type { StatsDTO } from "@/types/api";
import { CASES_TEST } from "../data";

/** Indicateurs des cases. Les volumes viennent de l'API ; délais, satisfaction et évolutions sont des données de test. */
export default function ReclamationsStats() {
  const { data } = useQuery({ queryKey: ["stats"], queryFn: () => getJSON<StatsDTO>("/api/stats") });
  const show = (count: (s: StatsDTO) => number) => (data ? count(data) : "—");

  return (
    <section
      aria-label="Indicateurs"
      className="grid grid-cols-2 gap-2.75 md:grid-cols-3 xl:grid-cols-[repeat(5,minmax(0,204fr))_minmax(0,268fr)]"
    >
      <StatCard tone="brand" icon={FolderAddIcon} label="Nbre de cases ouverts" value={show(openCaseCount)} unit="Cases" delta={CASES_TEST.openedDelta} />
      <StatCard tone="pink" icon={TimeIcon} label="Temps SLA traitement moyen" value={CASES_TEST.slaHours} unit="Heures" delta={CASES_TEST.slaDelta} deltaTone="success" />
      <StatCard tone="brand" icon={ClipboardIcon} label="Nbre de cases en cours" value={show(inProgressCaseCount)} unit="Cases" delta={CASES_TEST.inProgressDelta} />
      <StatCard tone="brand" icon={ClipboardIcon} label="Nbre de cases résolus" value={show(resolvedCaseCount)} unit="Cases" delta={CASES_TEST.resolvedDelta} />
      <StatCard tone="brand" icon={ClipboardIcon} label="Nbre de clients satisfaits" value={CASES_TEST.satisfied} unit="Clients" delta={CASES_TEST.satisfiedDelta} />
      <article className="flex min-h-35 flex-col justify-center rounded-panel bg-gradient-ember px-3.5 py-4 text-white sm:px-5 shadow-card">
        <h2 className="flex items-center gap-2 text-xs font-bold">
          <InfoFillIcon className="size-6.25" />
          Infos stats éclaires
        </h2>
        <p className="mt-3 text-xs leading-4">{CASES_TEST.insight}</p>
      </article>
    </section>
  );
}
