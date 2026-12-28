"use client";

import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getJSON, sendJSON } from "@/lib/api";
import { toast } from "@/stores/toast-store";
import type { GaugeTone } from "@/components/ui/gauge";
import type { QueueItemDTO } from "@/types/api";

/** Seuil de rappel : client ayant déjà contacté le centre au moins deux fois aujourd'hui. */
export const REPEAT_THRESHOLD = 2;

/** Clients en attente, triés par position (clé partagée `["queue"]`). */
export function useQueue() {
  return useQuery({
    queryKey: ["queue"],
    queryFn: () => getJSON<QueueItemDTO[]>("/api/queue"),
  });
}

/** Prise en charge d'un client en attente, puis ouverture de sa Vue 360°. */
export function useTakeQueueEntry() {
  const router = useRouter();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (entry: QueueItemDTO) =>
      sendJSON<{ clientId: string }>(`/api/queue/${entry.id}`, "PATCH"),
    onSuccess: (res, entry) => {
      toast.success(`Prise en charge de ${entry.name}`);
      queryClient.invalidateQueries({ queryKey: ["queue"] });
      queryClient.invalidateQueries({ queryKey: ["active-call"] });
      queryClient.invalidateQueries({ queryKey: ["stats"] });
      router.push(`/vue-360/${res.clientId}`);
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

/** Attente (mm:ss) au-delà de laquelle la jauge d'une ligne est vide. */
const MAX_WAIT_SECONDS = 360;

/** Jauge d'attente : part du délai restant, du vert au rouge. */
export function waitGauge(waitTime: string): { value: number; tone: GaugeTone } {
  const [minutes = 0, seconds = 0] = waitTime.split(":").map(Number);
  const value = Math.max(10, Math.round((1 - (minutes * 60 + seconds) / MAX_WAIT_SECONDS) * 100));
  const tone: GaugeTone = value >= 60 ? "ok" : value >= 50 ? "warn" : value >= 30 ? "late" : "critical";
  return { value, tone };
}
