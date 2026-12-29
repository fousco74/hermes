"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { CaseStatusBadge } from "@/features/reclamations/components/case-status";
import { useCases } from "@/features/reclamations/hooks/use-cases";
import { getJSON } from "@/lib/api";
import { CHANNEL_META } from "@/lib/channels";
import { cn } from "@/lib/utils";
import { useReclamationStore } from "@/stores/reclamation-store";
import type { InteractionDTO } from "@/types/api";

/** Contexte du client en conversation : cases et dernières interactions (grands écrans). */
export default function ChatContext({ clientId }: { clientId: string }) {
  const select = useReclamationStore((s) => s.select);
  const { data: allCases = [] } = useCases();
  const { data: interactions = [] } = useQuery({
    queryKey: ["interactions", clientId],
    queryFn: () => getJSON<InteractionDTO[]>(`/api/interactions?clientId=${encodeURIComponent(clientId)}`),
  });
  const cases = allCases.filter((c) => c.clientId === clientId).slice(0, 4);

  return (
    <aside aria-label="Contexte du client" className="hidden min-h-0 space-y-5 overflow-y-auto border-l border-black/5 p-4 2xl:block">
      <section>
        <h2 className="text-sm font-bold text-ink">Cases du client</h2>
        <ul className="mt-3 space-y-2">
          {cases.map((c) => (
            <li key={c.id}>
              <Link href="/cases" onClick={() => select(c.id)} className="block rounded-field p-3 shadow-card transition-colors hover:bg-brand-soft">
                <span className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-ink">{c.reference}</span>
                  <CaseStatusBadge status={c.status} />
                </span>
                <span className="mt-1 block text-xs text-muted">{c.subject}</span>
              </Link>
            </li>
          ))}
        </ul>
        {cases.length === 0 ? <p className="text-xs text-muted-soft">Aucun case pour ce client.</p> : null}
      </section>
      <section>
        <h2 className="text-sm font-bold text-ink">Dernières interactions</h2>
        <ul className="mt-3 space-y-3">
          {interactions.slice(0, 5).map((i) => {
            const meta = CHANNEL_META[i.channel];
            return (
              <li key={i.id} className="flex items-center gap-2.5 text-xs">
                <span className={cn("grid size-8 shrink-0 place-items-center rounded-full", meta.className)}>
                  <meta.icon className="size-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-bold text-ink">{i.title}</span>
                  <span className="block truncate text-muted">{i.subtitle}</span>
                </span>
                <span className="shrink-0 text-muted-soft">{i.dateLabel}</span>
              </li>
            );
          })}
        </ul>
        {interactions.length === 0 ? <p className="text-xs text-muted-soft">Aucune interaction enregistrée.</p> : null}
      </section>
    </aside>
  );
}
