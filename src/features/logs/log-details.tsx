"use client";

import { useEffect, useRef } from "react";
import { CrossIcon } from "@/components/icons";
import { StatusBadge } from "@/components/ui/badge";
import type { LogEntry } from "./data";
import { CATEGORY_LABELS, formatLogDate, LEVEL_META } from "./meta";

/** Détail d'un événement, en lecture seule : un journal ne se modifie pas et ne se supprime pas. */
export default function LogDetails({ log, onClose }: { log: LogEntry; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  const rows: [label: string, value: string | undefined][] = [
    ["Date", formatLogDate(log.createdAt)],
    ["Catégorie", CATEGORY_LABELS[log.category]],
    ["Utilisateur", log.user],
    ["Adresse source", log.source],
    ["ID client", log.clientCode],
    ["Requête", log.request && `${log.request.method} ${log.request.path}`],
    ["Code retour", log.request && String(log.request.status)],
    ["Temps de réponse", log.request && `${log.request.durationMs.toLocaleString("fr-FR")} ms`],
    ["ID de corrélation", log.correlationId],
  ];

  return (
    <dialog
      ref={ref}
      aria-labelledby="log-titre"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="m-auto w-120 max-w-[calc(100vw-2rem)] rounded-panel bg-card shadow-popover backdrop:bg-black/50"
    >
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <StatusBadge tone={LEVEL_META[log.level].tone}>{LEVEL_META[log.level].label}</StatusBadge>
            <h2 id="log-titre" className="mt-2 text-base font-bold text-ink">{log.event}</h2>
            <p className="mt-0.5 text-sm text-muted">{log.detail}</p>
          </div>
          <button
            type="button"
            aria-label="Fermer"
            onClick={onClose}
            className="grid size-9 shrink-0 place-items-center rounded-field text-muted hover:bg-surface focus-visible:outline-2 focus-visible:outline-brand pointer-coarse:size-11"
          >
            <CrossIcon className="size-5" />
          </button>
        </div>
        <dl className="mt-4 text-sm">
          {rows.map(([label, value]) =>
            value ? (
              <div key={label} className="flex justify-between gap-4 border-t border-line py-2.5">
                <dt className="shrink-0 text-muted-soft">{label}</dt>
                <dd className="min-w-0 break-all text-right text-ink">{value}</dd>
              </div>
            ) : null,
          )}
        </dl>
      </div>
    </dialog>
  );
}
