"use client";

import { useState } from "react";
import { ChevronDownIcon } from "@/components/icons";
import { ButtonLink } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useActiveCall, useCallDuration } from "../hooks/use-call";
import CallPanel from "./call-panel";
import { RecordingDot } from "./call-controls";

/** Bulle flottante « Appel en cours », réductible pour ne pas masquer la page. */
export default function CallWidget({ defaultCollapsed = false }: { defaultCollapsed?: boolean }) {
  const { data: call } = useActiveCall();
  // null : tant que l'agent n'a rien choisi, la bulle est réduite sur téléphone et tablette, ouverte au-delà.
  const [collapsed, setCollapsed] = useState<boolean | null>(defaultCollapsed ? true : null);
  const duration = useCallDuration(call?.startedAt);
  if (!call) return null;

  const pill = (
    <button
      type="button"
      onClick={() => setCollapsed(false)}
      className={cn(
        "fixed bottom-4 right-3 z-40 flex h-11 items-center gap-3 rounded-panel bg-gradient-night px-4 text-sm text-white shadow-floating md:bottom-6 md:right-6",
        collapsed === null && "lg:hidden",
      )}
    >
      <RecordingDot />
      {call.name}
      <span className="font-bold tabular-nums">{duration}</span>
    </button>
  );
  if (collapsed) return pill;

  return (
    <>
      {collapsed === null ? pill : null}
      <div
        className={cn(
          "fixed bottom-3 right-3 z-40 max-h-[calc(100dvh-1.5rem)] w-75 max-w-[calc(100vw-1.5rem)] overflow-y-auto rounded-panel md:bottom-6 md:right-6",
          collapsed === null && "max-lg:hidden",
        )}
      >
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
    </>
  );
}
