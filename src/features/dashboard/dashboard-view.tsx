"use client";

import { useQuery } from "@tanstack/react-query";
import { getJSON } from "@/lib/api";
import { formatFcfa } from "@/lib/format";
import { STATUS_LABELS } from "@/lib/reclamations";
import { Gauge, type GaugeTone } from "@/components/ui/gauge";
import { StatCard } from "@/components/ui/stat-card";
import {
  ComplaintIcon,
  ConnectIcon,
  QueueIcon,
  TimeIcon,
} from "@/components/icons";
import { Card } from "@/components/ui/panel";
import { openCaseCount } from "@/lib/case-stats";
import type { ReclamationStatus, StatsDTO } from "@/types/api";
import AnalyticsSection from "./analytics-section";

const STATUS_TONE: Record<ReclamationStatus, GaugeTone> = {
  NOUVEAU: "info",
  EN_ANALYSE: "warn",
  INTERVENTION: "brand",
  RESOLUTION: "sla",
  CLOTURE: "neutral",
};

export default function DashboardView() {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["stats"],
    queryFn: () => getJSON<StatsDTO>("/api/stats"),
  });

  if (isLoading) {
    return <p className="text-sm text-muted-soft">Chargement du tableau de bord…</p>;
  }
  if (isError || !data) {
    return <p className="text-sm text-danger">{(error as Error)?.message ?? "Erreur"}</p>;
  }

  const maxStatus = Math.max(1, ...data.reclamationsByStatus.map((s) => s.count));

  return (
    <div className="space-y-6">
      <section aria-label="En ce moment" className="space-y-3.5">
        <h1 className="text-heading font-bold text-ink">En ce moment</h1>
        <div className="grid grid-cols-2 gap-2.5 md:gap-3.5 xl:grid-cols-4">
          <StatCard label="Clients en attente" value={data.queueWaiting} unit="Clients" icon={QueueIcon} tone="brand" />
          <StatCard label="Temps d'attente moyen" value={data.avgWaitLabel} unit="min" icon={TimeIcon} tone="pink" />
          <StatCard label="Interactions du jour" value={data.interactionsToday} icon={ConnectIcon} tone="info" />
          <StatCard label="Réclamations ouvertes" value={openCaseCount(data)} unit={`sur ${data.reclamationsTotal}`} icon={ComplaintIcon} tone="danger" />
        </div>

        <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-[minmax(0,1fr)_minmax(0,344px)]">
          <Card aria-label="Cases par statut" className="p-4 sm:p-5">
            <h2 className="text-sm font-bold text-ink">Cases par statut</h2>
            <div className="mt-4 space-y-3.5">
              {data.reclamationsByStatus.map((row) => (
                <div key={row.status} className="flex items-center gap-3">
                  <span className="w-20 shrink-0 text-xs text-muted">{STATUS_LABELS[row.status]}</span>
                  <Gauge value={(row.count / maxStatus) * 100} tone={STATUS_TONE[row.status]} label={STATUS_LABELS[row.status]} className="h-2.5 min-w-0 flex-1" />
                  <span className="w-8 shrink-0 text-right text-xs font-bold tabular-nums text-ink">{row.count}</span>
                </div>
              ))}
            </div>
          </Card>
          <Card aria-label="Portefeuille" className="p-4 sm:p-5">
            <h2 className="text-sm font-bold text-ink">Portefeuille</h2>
            <dl className="mt-3 divide-y divide-line text-xs">
              {[
                ["Clients", data.clients.toLocaleString("fr-FR")],
                ["Abonnements actifs", data.servicesActive.toLocaleString("fr-FR")],
                ["Solde Mobile Money cumulé", formatFcfa(data.mobileMoneyTotal)],
                ["SLA restant moyen", `${data.slaAverage} %`],
              ].map(([label, value]) => (
                <div key={label} className="flex items-baseline justify-between gap-3 py-2.5">
                  <dt className="text-muted">{label}</dt>
                  <dd className="text-sm font-bold text-ink">{value}</dd>
                </div>
              ))}
            </dl>
          </Card>
        </div>
      </section>

      <AnalyticsSection />
    </div>
  );
}
