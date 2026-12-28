"use client";

import type { ReactNode } from "react";
import { formatTimeFr } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ActiveCallDTO } from "@/types/api";
import { useCallDuration } from "../hooks/use-call";
import { HangupButton, MuteAndHold, RecordingDot } from "./call-controls";
import NextClientButton from "./next-client-button";

/** Panneau d'appel vertical, partagé par la Vue 360° (Synthèse) et la bulle flottante. */
export default function CallPanel({
  call,
  showClient = false,
  children,
  className,
}: {
  call: ActiveCallDTO | null | undefined;
  /** Affiche la ligne « Client » (hors Vue 360°). */
  showClient?: boolean;
  children?: ReactNode;
  className?: string;
}) {
  const duration = useCallDuration(call?.startedAt);
  const rows: [string, string][] = call
    ? [
        ["Heure de début", formatTimeFr(new Date(call.startedAt))],
        ["Motif", call.reason],
        ...(showClient ? ([["Client", call.name]] as [string, string][]) : []),
      ]
    : [];

  return (
    <section aria-label="Appel" className={cn("rounded-panel bg-gradient-night p-4 text-white", className)}>
      <div className="flex items-center justify-between px-1">
        <h2 className="text-sm font-bold">{call ? "Appel en cours" : "Aucun appel en cours"}</h2>
        {call ? <RecordingDot className="size-3.5" /> : null}
      </div>

      {call ? (
        <div className="mt-4 flex flex-col items-center">
          <span className="grid size-17.5 place-items-center rounded-full bg-brand text-2xl">{call.initials}</span>
          <p className="mt-3 text-title tabular-nums">{duration}</p>
        </div>
      ) : null}

      <div className="mt-4 flex items-center justify-center gap-2">
        {call ? (
          <>
            <MuteAndHold size="panel" disabled={false} />
            <HangupButton size="panel" disabled={false} />
          </>
        ) : null}
        <NextClientButton icon={false} size="panel" className="min-w-0 flex-1" />
      </div>

      {rows.length ? (
        <dl className="mt-4 space-y-2.5 border-t border-white/10 px-1 pt-4 text-xs">
          {rows.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4">
              <dt className="shrink-0">{label}</dt>
              <dd className="text-right">{value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      {children}
    </section>
  );
}
