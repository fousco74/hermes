import { StatusBadge } from "@/components/ui/badge";
import type { GaugeTone } from "@/components/ui/gauge";
import { STATUS_LABELS } from "@/lib/reclamations";
import type { ReclamationStatus } from "@/types/api";
import { STATUS_TONE } from "../status";

export function CaseStatusBadge({ status }: { status: ReclamationStatus }) {
  return <StatusBadge tone={STATUS_TONE[status]}>{STATUS_LABELS[status]}</StatusBadge>;
}

/** Couleur de la jauge SLA : un case résolu ou clôturé n'est plus en alerte. */
export function slaTone(status: ReclamationStatus, percent: number): GaugeTone {
  if (status === "RESOLUTION" || status === "CLOTURE" || percent >= 60) return "sla";
  return percent >= 40 ? "late" : "critical";
}
