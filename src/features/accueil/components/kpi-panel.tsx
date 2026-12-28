"use client";

import { useQuery } from "@tanstack/react-query";
import { ComplaintIcon, LikeIcon, TimeIcon } from "@/components/icons";
import { StatCard } from "@/components/ui/stat-card";
import { getJSON } from "@/lib/api";
import { openCaseCount } from "@/lib/case-stats";
import type { StatsDTO } from "@/types/api";
import { KPI_TEST } from "../data";

/** Indicateurs de l'accueil sur panneau orange. */
export default function KpiPanel() {
  const { data } = useQuery({ queryKey: ["stats"], queryFn: () => getJSON<StatsDTO>("/api/stats") });
  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <section aria-label="Indicateurs" className="grid gap-3.75 rounded-panel bg-gradient-ember px-3.75 py-6 sm:grid-cols-3 xl:grid-cols-1">
      <StatCard size="md" tone="pink" icon={TimeIcon} label="Temps d'attente moyen" value={data?.avgWaitLabel ?? "—"} unit="min" delta={KPI_TEST.waitDelta} deltaTone="success" />
      <StatCard size="md" tone="danger" icon={ComplaintIcon} label="Réclamations ouvertes" value={data ? pad(openCaseCount(data)) : "—"} unit="réclamations" delta={KPI_TEST.casesDelta} deltaTone="info" />
      <StatCard size="md" tone="success" icon={LikeIcon} label="Satisfaction client" value={KPI_TEST.satisfaction} unit="%" delta={KPI_TEST.satisfactionDelta} deltaTone="success" />
    </section>
  );
}
