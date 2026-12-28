import type { BadgeTone } from "@/components/ui/badge";
import type { ReclamationStatus } from "@/types/api";

/** Couleur du badge de statut d'un case (valeurs de la maquette « Cases »). */
export const STATUS_TONE: Record<ReclamationStatus, BadgeTone> = {
  NOUVEAU: "brand",
  EN_ANALYSE: "warning",
  INTERVENTION: "info",
  RESOLUTION: "success",
  CLOTURE: "neutral",
};
