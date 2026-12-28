"use client";

import { useState } from "react";
import { ChevronDownIcon } from "@/components/icons";
import { ButtonLink } from "@/components/ui/button";
import { useActiveCall, useCallDuration } from "../hooks/use-call";
import CallPanel from "./call-panel";
import { RecordingDot } from "./call-controls";

/** Bulle flottante « Appel en cours », réductible pour ne pas masquer la page. */
export default function CallWidget({ defaultCollapsed = false }: { defaultCollapsed?: boolean }) {
  const { data: call } = useActiveCall();
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const duration = useCallDuration(call?.startedAt);
  if (!call) return null;

  if (collapsed) {
    return (
      <button
        type="button"
        onClick={() => setCollapsed(false)}
        className="fixed bottom-6 right-6 z-40 flex h-11 items-center gap-3 rounded-panel bg-gradient-night px-4 text-sm text-white shadow-floating"
      >
        <RecordingDot />
        {call.name}
        <span className="font-bold tabular-nums">{duration}</span>
      </button>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 z-40 w-75">
      <CallPanel call={call} showClient className="shadow-floating">
        <ButtonLink href={`/vue-360/${call.clientId}`} variant="primary" className="mt-4 w-full">
          Voir la vue 360°
        </ButtonLink>
        <button
          type="button"
          onClick={() => setCollapsed(true)}
          className="mx-auto mt-3 flex items-center gap-1 text-mini text-white/80 hover:text-white"
        >
          Réduire <ChevronDownIcon className="size-3.5" />
        </button>
      </CallPanel>
    </div>
  );
}
