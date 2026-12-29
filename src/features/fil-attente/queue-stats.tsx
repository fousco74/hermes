"use client";

import { useQuery } from "@tanstack/react-query";
import { ComplaintIcon, ConnectIcon, LikeIcon, PersonIcon, TimeIcon } from "@/components/icons";
import { StatCard } from "@/components/ui/stat-card";
import { KPI_TEST } from "@/features/accueil/data";
import { getJSON } from "@/lib/api";
import { openCaseCount } from "@/lib/case-stats";
import type { StatsDTO } from "@/types/api";

export default function QueueStats() {
  const { data } = useQuery({ queryKey: ["stats"], queryFn: () => getJSON<StatsDTO>("/api/stats") });
  const show = (n: number | undefined) => (n === undefined ? "—" : String(n).padStart(2, "0"));

  return (
    <section aria-label="Indicateurs" className="grid grid-cols-2 gap-2.5 max-md:*:last:col-span-2 md:grid-cols-6 md:gap-3.5 md:max-xl:*:col-span-2 md:max-xl:*:nth-[n+4]:col-span-3 xl:grid-cols-5">
      <StatCard tone="brand" icon={PersonIcon} label="Clients en attente" value={show(data?.queueWaiting)} unit="Clients" delta={KPI_TEST.queueDelta} />
      <StatCard tone="pink" icon={TimeIcon} label="Temps d'attente moyen" value={data?.avgWaitLabel ?? "—"} unit="min" delta={KPI_TEST.waitDelta} deltaTone="success" />
      <StatCard tone="info" icon={ConnectIcon} label="Nbre interactions du jour" value={show(data?.interactionsToday)} unit="Interactions" delta={KPI_TEST.interactionsDelta} deltaTone="danger" />
      <StatCard tone="danger" icon={ComplaintIcon} label="Réclamations ouvertes" value={show(data ? openCaseCount(data) : undefined)} unit="réclamations" delta={KPI_TEST.casesDelta} deltaTone="info" />
      <StatCard tone="success" icon={LikeIcon} label="Satisfaction client" value={KPI_TEST.satisfaction} unit="%" delta={KPI_TEST.satisfactionDelta} deltaTone="success" />
    </section>
  );
}
