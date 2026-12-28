"use client";

import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNow } from "@/hooks/use-now";
import { getJSON, sendJSON } from "@/lib/api";
import { useCallStore } from "@/stores/call-store";
import { toast } from "@/stores/toast-store";
import type { ActiveCallDTO, QueueItemDTO } from "@/types/api";

export function formatDuration(totalSeconds: number): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  const hours = Math.floor(totalSeconds / 3600);
  const rest = `${pad(Math.floor((totalSeconds % 3600) / 60))}:${pad(totalSeconds % 60)}`;
  return hours > 0 ? `${hours}:${rest}` : rest;
}

const elapsedSince = (startedAt: string, nowSeconds: number) =>
  Math.max(0, nowSeconds - Math.floor(new Date(startedAt).getTime() / 1000));

/** Appel en cours (clé partagée `["active-call"]`), `null` si aucun. */
export function useActiveCall() {
  return useQuery({
    queryKey: ["active-call"],
    queryFn: () => getJSON<ActiveCallDTO | null>("/api/queue/active"),
    refetchInterval: 5000,
  });
}

/** Durée écoulée depuis la prise en charge, au format mm:ss. */
export function useCallDuration(startedAt: string | undefined): string {
  const now = useNow();
  return startedAt && now !== null ? formatDuration(elapsedSince(startedAt, now)) : "00:00";
}

/** Raccrocher et passer au client suivant : mêmes règles sur tous les écrans. */
export function useCallActions() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const resetControls = useCallStore((s) => s.reset);

  const refresh = () => {
    resetControls();
    for (const key of ["active-call", "queue", "stats", "interactions", "history"]) {
      queryClient.invalidateQueries({ queryKey: [key] });
    }
  };

  /** Clôt l'appel en cours puis journalise sa durée dans l'historique du client. */
  const endCurrentCall = async () => {
    const call = await getJSON<ActiveCallDTO | null>("/api/queue/active");
    if (!call) return;
    await sendJSON("/api/queue/active", "DELETE");
    await sendJSON("/api/interactions", "POST", {
      clientId: call.clientId,
      channel: "APPEL_ENTRANT",
      title: "Appel terminé",
      subtitle: `Durée ${formatDuration(elapsedSince(call.startedAt, Math.floor(Date.now() / 1000)))}`,
    });
  };

  const hangup = useMutation({
    mutationFn: endCurrentCall,
    onSuccess: () => toast.success("Appel terminé · interaction journalisée"),
    onError: (e: Error) => toast.error(e.message),
    onSettled: refresh,
  });

  const next = useMutation({
    mutationFn: async () => {
      // La file est lue avant de raccrocher : file vide = l'appel en cours continue.
      const [first] = await getJSON<QueueItemDTO[]>("/api/queue");
      if (!first) throw new Error("Aucun client en attente");
      await endCurrentCall();
      await sendJSON(`/api/queue/${first.id}`, "PATCH");
      return first;
    },
    onSuccess: (first) => {
      toast.success(`Client suivant : ${first.name}`);
      router.push(`/vue-360/${first.clientId}`);
    },
    onError: (e: Error) => toast.error(e.message),
    onSettled: refresh,
  });

  return { hangup, next, pending: hangup.isPending || next.isPending };
}
