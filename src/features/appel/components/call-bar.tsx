"use client";

import { GripDotsIcon, PhoneVoiceIcon } from "@/components/icons";
import { formatTimeFr } from "@/lib/format";
import { useActiveCall, useCallDuration } from "../hooks/use-call";
import { HangupButton, MuteAndHold, RecordingDot } from "./call-controls";
import NextClientButton from "./next-client-button";

/** Barre « Appel en cours » de l'accueil. */
export default function CallBar() {
  const { data: call } = useActiveCall();
  const duration = useCallDuration(call?.startedAt);

  return (
    <section
      aria-label="Appel"
      className="flex min-h-28.5 items-center gap-3 rounded-panel bg-gradient-night px-3 py-3 text-white shadow-card"
    >
      <GripDotsIcon className="hidden size-5.5 shrink-0 text-muted md:block" />
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-3 px-1">
          <h2 className="flex items-center gap-1.5 text-sm font-bold">
            <PhoneVoiceIcon className="size-4.25" />
            {call ? "Appel en cours" : "Aucun appel en cours"}
          </h2>
          {call ? (
            <p className="flex items-center gap-2 text-mini">
              Enregistrement <RecordingDot />
            </p>
          ) : null}
        </div>
        <div className="mt-2.5 flex flex-wrap sm:mt-1.5 items-center gap-2.5">
          <p className="mr-auto min-w-22 px-1 text-display sm:mr-0 tabular-nums">{duration}</p>
          <dl className="order-1 flex h-14.5 min-w-40 flex-1 basis-full flex-col sm:order-none sm:basis-0 justify-between rounded-chip border border-night-control px-2.5 py-1.5 text-micro text-white/80">
            <div className="flex justify-between gap-3">
              <dt>Heure de début</dt>
              <dd>{call ? formatTimeFr(new Date(call.startedAt)) : "—"}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt>Motif</dt>
              <dd className="line-clamp-2 max-w-30 text-right leading-tight">{call?.reason ?? "—"}</dd>
            </div>
          </dl>
          <MuteAndHold size="bar" disabled={!call} />
          <NextClientButton size="md" className="order-2 basis-full sm:order-none sm:min-w-37.5 sm:basis-auto" />
          <HangupButton size="bar" disabled={!call} />
        </div>
      </div>
      <GripDotsIcon className="hidden size-5.5 shrink-0 text-muted md:block" />
    </section>
  );
}
