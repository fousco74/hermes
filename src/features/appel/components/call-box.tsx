"use client";

import { formatTimeFr } from "@/lib/format";
import type { ActiveCallDTO } from "@/types/api";
import { useCallDuration } from "../hooks/use-call";

/** Encadré de l'appel en cours dans le bandeau client de la Vue 360°. */
export default function CallBox({ call }: { call: ActiveCallDTO }) {
  const duration = useCallDuration(call.startedAt);
  return (
    <dl
      aria-label="Appel en cours"
      className="flex h-14.75 w-86.5 max-w-full items-center justify-between gap-4 rounded-chip border border-ink px-3 sm:gap-6 sm:px-5 text-micro text-ink"
    >
      <div>
        <dt>Durée</dt>
        <dd className="text-display tabular-nums">{duration}</dd>
      </div>
      <div className="flex min-w-0 max-w-47 flex-1 flex-col gap-2">
        <div className="flex justify-between gap-3">
          <dt>Heure de début</dt>
          <dd>{formatTimeFr(new Date(call.startedAt))}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt>Motif</dt>
          <dd className="line-clamp-2 max-w-25 text-right leading-tight">{call.reason}</dd>
        </div>
      </div>
    </dl>
  );
}
