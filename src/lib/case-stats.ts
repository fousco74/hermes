import type { ReclamationStatus, StatsDTO } from "@/types/api";

const count = (stats: StatsDTO, statuses: ReclamationStatus[]) =>
  stats.reclamationsByStatus.filter((r) => statuses.includes(r.status)).reduce((sum, r) => sum + r.count, 0);

export const openCaseCount = (s: StatsDTO) => count(s, ["NOUVEAU", "EN_ANALYSE", "INTERVENTION"]);
export const inProgressCaseCount = (s: StatsDTO) => count(s, ["EN_ANALYSE", "INTERVENTION"]);
export const resolvedCaseCount = (s: StatsDTO) => count(s, ["RESOLUTION", "CLOTURE"]);
