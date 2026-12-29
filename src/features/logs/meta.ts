import type { BadgeTone } from "@/components/ui/badge";
import type { ChartSeries } from "@/components/ui/chart";
import type { LogCategory, LogLevel } from "./data";

export const LEVEL_META: Record<LogLevel, { label: string; tone: BadgeTone }> = {
  info: { label: "Info", tone: "info" },
  warning: { label: "Avertissement", tone: "warning" },
  error: { label: "Erreur", tone: "danger" },
};

export const LEVEL_SERIES: ChartSeries[] = [
  { key: "info", label: "Info", color: "var(--color-info)" },
  { key: "warning", label: "Avertissement", color: "var(--color-warning)" },
  { key: "error", label: "Erreur", color: "var(--color-danger)" },
];

export const CATEGORY_LABELS: Record<LogCategory, string> = {
  connexion: "Connexions",
  appel: "Appels",
  action: "Actions des agents",
  administration: "Administration",
  api: "API",
  systeme: "Système",
};

const pad = (value: number) => String(value).padStart(2, "0");

/** « 28.12.2026 · 16:30:05 », en heure locale. */
export function formatLogDate(iso: string): string {
  const d = new Date(iso);
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()} · ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}
