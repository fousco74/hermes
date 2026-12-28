"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getJSON, sendJSON } from "@/lib/api";
import { STATUS_LABELS } from "@/lib/reclamations";
import { toast } from "@/stores/toast-store";
import type { ReclamationDTO, ReclamationStatus } from "@/types/api";

const KEY = ["reclamations"];

export function useCases() {
  return useQuery({ queryKey: KEY, queryFn: () => getJSON<ReclamationDTO[]>("/api/reclamations") });
}

/** Changement de statut d'un case, appliqué immédiatement puis confirmé par l'API. */
export function useMoveCase() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: ReclamationStatus }) =>
      sendJSON<ReclamationDTO>(`/api/reclamations/${id}`, "PATCH", { status }),
    onMutate: async ({ id, status }) => {
      await queryClient.cancelQueries({ queryKey: KEY });
      const prev = queryClient.getQueryData<ReclamationDTO[]>(KEY);
      queryClient.setQueryData<ReclamationDTO[]>(KEY, (old) => old?.map((r) => (r.id === id ? { ...r, status } : r)));
      return { prev };
    },
    onError: (e: Error, _vars, ctx) => {
      if (ctx?.prev) queryClient.setQueryData(KEY, ctx.prev);
      toast.error(e.message);
    },
    onSuccess: (updated) => toast.success(`${updated.reference} → ${STATUS_LABELS[updated.status]}`),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: KEY });
      queryClient.invalidateQueries({ queryKey: ["stats"] });
    },
  });
}
