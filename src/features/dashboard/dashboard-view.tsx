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
  PersonIcon,
  QueueIcon,
} from "@/components/icons";
import type { ReclamationStatus, StatsDTO } from "@/types/api";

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
      <section className="grid grid-cols-2 gap-5 xl:grid-cols-4">
        <StatCard label="Clients" value={data.clients} icon={PersonIcon} tone="brand" />
        <StatCard label="File d'attente" value={data.queueWaiting} icon={QueueIcon} tone="info" />
        <StatCard label="Interactions" value={data.interactions} icon={ConnectIcon} tone="success" />
        <StatCard label="Réclamations" value={data.reclamationsTotal} icon={ComplaintIcon} tone="danger" />
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_344px]">
        <section className="rounded-panel bg-card p-6 shadow-card">
          <h2 className="text-sm font-bold text-ink">Réclamations par statut</h2>
          <div className="mt-5 space-y-4">
            {data.reclamationsByStatus.map((row) => (
              <div key={row.status} className="flex items-center gap-3">
                <span className="w-24 shrink-0 text-xs text-muted">{STATUS_LABELS[row.status]}</span>
                <Gauge value={(row.count / maxStatus) * 100} tone={STATUS_TONE[row.status]} label={STATUS_LABELS[row.status]} className="h-3 flex-1" />
                <span className="w-8 shrink-0 text-right text-xs font-bold text-ink">{row.count}</span>
              </div>
            ))}
          </div>
        </section>

        <div className="space-y-6">
          <section className="rounded-panel bg-card p-6 shadow-card">
            <p className="text-sm font-bold text-ink">Solde Mobile Money (cumul)</p>
            <p className="mt-3 text-2xl font-bold text-brand">{formatFcfa(data.mobileMoneyTotal)}</p>
          </section>
          <section className="rounded-panel bg-card p-6 shadow-card">
            <p className="text-sm font-bold text-ink">Abonnements actifs</p>
            <p className="mt-3 text-2xl font-bold text-ink">{data.servicesActive}</p>
          </section>
        </div>
      </div>
    </div>
  );
}
