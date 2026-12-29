"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChatIcon,
  ClockUserIcon,
  ComplaintIcon,
  InterventionIcon,
  PersonSlashIcon,
  ProfileSearchIcon,
  TransferIcon,
} from "@/components/icons";
import { ActionTile } from "@/components/ui/action-tile";
import { Card } from "@/components/ui/panel";
import { useCases } from "@/features/reclamations/hooks/use-cases";
import { useReclamationStore } from "@/stores/reclamation-store";
import { toast } from "@/stores/toast-store";

/** Colonne droite de la file d'attente : réclamations en cours et actions rapides. */
export default function QueueSidePanel() {
  const router = useRouter();
  const select = useReclamationStore((s) => s.select);
  const { data = [], isLoading } = useCases();
  const ongoing = data.filter((r) => r.status === "EN_ANALYSE" || r.status === "INTERVENTION").slice(0, 4);
  const simulated = (label: string) => () => toast.info(`${label} — action simulée`);

  return (
    <aside className="grid min-w-0 grid-cols-1 items-start gap-3.5 md:max-xl:grid-cols-2">
      <Card className="p-3 pt-4">
        <div className="flex justify-between px-3">
          <h2 className="text-sm font-bold text-ink">Réclamations en cours</h2>
          <Link href="/cases" className="text-xs text-brand underline underline-offset-2">
            Voir tout
          </Link>
        </div>
        <ul className="mt-4 space-y-2.5">
          {ongoing.map((r) => (
            <li key={r.id}>
              <Link
                href="/cases"
                onClick={() => select(r.id)}
                className="flex items-center gap-3 rounded-panel p-3.5 shadow-card transition-colors hover:bg-brand-soft"
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-danger-soft text-danger">
                  <ComplaintIcon className="size-5" />
                </span>
                <span className="min-w-0 flex-1 text-xs text-ink">
                  <span className="block font-bold">{r.reference}</span>
                  <span className="mt-1 block truncate">{r.subject}</span>
                  <span className="mt-1.5 block text-micro text-muted-soft">{r.createdAtLabel}</span>
                </span>
                <span className="flex flex-col items-center gap-1 text-xs text-success" title="SLA restant">
                  <ClockUserIcon className="size-5" />
                  {r.slaPercent} %
                </span>
              </Link>
            </li>
          ))}
        </ul>
        {!isLoading && ongoing.length === 0 ? (
          <p className="py-6 text-center text-xs text-muted-soft">Aucune réclamation en cours.</p>
        ) : null}
      </Card>

      <Card className="p-4">
        <h2 className="px-1 text-sm font-bold text-ink">Actions rapides</h2>
        <div className="mt-3.5 grid grid-cols-3 gap-2.5">
          <ActionTile label="Chat" icon={ChatIcon} onClick={() => router.push("/chat")} />
          <ActionTile label="Réclamation" icon={ComplaintIcon} onClick={() => router.push("/cases/nouveau")} />
          <ActionTile label="N° spécifique" icon={ProfileSearchIcon} onClick={simulated("N° spécifique")} />
          <ActionTile label="Transfert" icon={TransferIcon} onClick={simulated("Transfert")} />
          <ActionTile label="Intervention" icon={InterventionIcon} onClick={simulated("Intervention")} />
          <ActionTile label="Signaler" icon={PersonSlashIcon} onClick={simulated("Signaler")} />
        </div>
      </Card>
    </aside>
  );
}
