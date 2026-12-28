"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CloseSquareIcon,
  ConnectIcon,
  InterventionIcon,
  PauseSquareIcon,
  ProfileSearchIcon,
  RelaunchIcon,
} from "@/components/icons";
import { ActionTile } from "@/components/ui/action-tile";
import { Avatar } from "@/components/ui/avatar";
import { Gauge } from "@/components/ui/gauge";
import { Card } from "@/components/ui/panel";
import { MoreButton } from "@/components/ui/text-link";
import { toast } from "@/stores/toast-store";
import type { ReclamationDTO } from "@/types/api";
import { TEAM_TEST } from "../data";
import { useMoveCase } from "../hooks/use-cases";
import type { IconComponent } from "../types";
import { CaseStatusBadge, slaTone } from "./case-status";

function Member({ name, role }: { name: string; role: string }) {
  return (
    <li className="flex items-center gap-2.5">
      <Avatar name={name} className="size-8.75" />
      <span className="text-micro leading-3.5 text-ink">
        <span className="block font-bold">{name}</span>
        {role}
      </span>
    </li>
  );
}

/** Détail du case sélectionné et actions rapides. */
export default function ComplaintDetailLive({
  selected,
  showActions,
}: {
  selected: ReclamationDTO | undefined;
  /** Actions rapides sous le détail (vue Kanban). */
  showActions: boolean;
}) {
  const router = useRouter();
  const move = useMoveCase();
  const [teamOpen, setTeamOpen] = useState(false);

  if (!selected) {
    return <Card className="p-5 text-sm text-muted-soft">Sélectionnez un case pour voir son détail.</Card>;
  }

  const actions: { label: string; icon: IconComponent; run: () => void; disabled?: boolean }[] = [
    { label: "Interaction", icon: ConnectIcon, run: () => router.push(`/vue-360/${selected.clientId}`) },
    { label: "Relancer", icon: RelaunchIcon, run: () => toast.info(`Relance de ${selected.clientName} — action simulée`) },
    { label: "N° spécifique", icon: ProfileSearchIcon, run: () => toast.info("N° spécifique — action simulée") },
    { label: "Mettre en attente", icon: PauseSquareIcon, run: () => toast.info("Mise en attente — action simulée") },
    {
      label: "Intervention",
      icon: InterventionIcon,
      disabled: selected.status === "INTERVENTION",
      run: () => move.mutate({ id: selected.id, status: "INTERVENTION" }),
    },
    {
      label: "Clôturer",
      icon: CloseSquareIcon,
      disabled: selected.status === "CLOTURE",
      run: () => move.mutate({ id: selected.id, status: "CLOTURE" }),
    },
  ];

  return (
    <div className="min-w-0 space-y-2.5">
      <Card aria-label={`Détail du case ${selected.reference}`} className="px-5.5 pb-5 pt-4.5">
        <div className="flex items-start justify-between gap-2">
          <h2 className="text-sm font-bold text-ink">{selected.reference}</h2>
          <CaseStatusBadge status={selected.status} />
        </div>
        <p className="mt-1.5 text-xs text-ink">{selected.subject}</p>
        <p className="mt-2 text-micro text-muted-soft">
          {selected.createdAtLabel}
          <span className="block pl-1.5">• {selected.channel}</span>
        </p>

        <div className="mt-3.5 flex justify-between text-xs text-muted-soft">
          <span>SLA</span>
          <span>{selected.slaPercent}%</span>
        </div>
        <Gauge
          value={selected.slaPercent}
          tone={slaTone(selected.status, selected.slaPercent)}
          label="SLA restant"
          className="mt-1.5 h-1.75 w-full"
        />
        {selected.slaRemaining ? <p className="mt-2 text-xs text-danger">{selected.slaRemaining}</p> : null}

        <section aria-label="Client" className="mt-5 flex items-start gap-2.5 rounded-panel p-3.5 shadow-card">
          <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-full bg-brand text-lg text-white">
            {selected.clientInitials}
          </span>
          <div className="min-w-0 flex-1 text-micro text-ink">
            <div className="flex justify-between gap-2">
              <p className="truncate text-caption font-bold text-ink-soft">{selected.clientName}</p>
              <Link href={`/vue-360/${selected.clientId}`} className="shrink-0 text-brand underline underline-offset-2">
                Voir tout
              </Link>
            </div>
            <p>{selected.clientPhone}</p>
            <p className="truncate">{selected.clientEmail}</p>
            <p>{selected.clientAddress}</p>
          </div>
        </section>

        {selected.description ? (
          <section className="mt-5 text-xs text-ink">
            <h3 className="font-bold">Description</h3>
            <p className="mt-2 whitespace-pre-line leading-4.25">{selected.description}</p>
          </section>
        ) : null}

        <section className="mt-5 rounded-panel px-4.5 py-3 shadow-card">
          <div className="flex justify-between">
            <h3 className="text-caption font-bold text-ink-soft">Équipe assignée</h3>
            <MoreButton aria-expanded={teamOpen} onClick={() => setTeamOpen((v) => !v)}>
              {teamOpen ? "Réduire" : "Voir tout"}
            </MoreButton>
          </div>
          <ul className="mt-2 space-y-2">
            {selected.assigneeName ? (
              <Member name={selected.assigneeName} role={selected.assigneeRole ?? "—"} />
            ) : (
              <li className="text-xs text-muted-soft">Aucun intervenant assigné.</li>
            )}
            {teamOpen ? TEAM_TEST.map((m) => <Member key={m.name} {...m} />) : null}
          </ul>
        </section>
      </Card>

      {showActions ? <Card className="p-5">
        <h2 className="text-sm font-bold text-ink">Actions rapides</h2>
        <div className="mt-3.5 grid grid-cols-3 gap-2.5">
          {actions.map((a) => (
            <ActionTile key={a.label} label={a.label} icon={a.icon} onClick={a.run} disabled={a.disabled || move.isPending} />
          ))}
        </div>
      </Card> : null}
    </div>
  );
}
