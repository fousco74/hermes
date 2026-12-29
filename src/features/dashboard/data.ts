import { CHANNEL_ORDER } from "@/lib/channels";
import type { InteractionChannelDTO } from "@/types/api";

/**
 * Données de test de l'analyse d'activité, en attendant l'API de supervision.
 * Elles sont déterministes (mêmes valeurs à chaque affichage) et tous les blocs du
 * tableau de bord sont calculés à partir d'elles, pour que les chiffres concordent.
 */
export interface DayStat {
  /** Nombre de jours avant aujourd'hui (0 = hier, dernier jour complet). */
  age: number;
  date: Date;
  channel: InteractionChannelDTO;
  interactions: number;
  /** Résolues dès le premier contact. */
  firstContact: number;
  /** Durée totale de traitement, en secondes. */
  handleSeconds: number;
  slaMet: number;
  satisfied: number;
  casesOpened: number;
  casesClosed: number;
  sales: number;
}

export const HISTORY_DAYS = 182;
export const SLA_TARGET = 90;

const BASE: Record<InteractionChannelDTO, { volume: number; seconds: number; salesRate: number }> = {
  "appel-entrant": { volume: 180, seconds: 312, salesRate: 0.04 },
  "appel-sortant": { volume: 60, seconds: 245, salesRate: 0.12 },
  chat: { volume: 90, seconds: 420, salesRate: 0.05 },
  agence: { volume: 45, seconds: 560, salesRate: 0.22 },
};

/** Ventes attendues par jour et par canal. */
export const SALES_TARGET_PER_DAY: Record<InteractionChannelDTO, number> = {
  "appel-entrant": 7,
  "appel-sortant": 7,
  chat: 5,
  agence: 9,
};

/** Charge relative de dimanche à samedi. */
const WEEKDAY_LOAD = [0.35, 1.15, 1.05, 1, 1, 1.1, 0.6];

export const HOURS = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19];
const HOUR_LOAD = [0.05, 0.1, 0.13, 0.12, 0.07, 0.06, 0.09, 0.11, 0.11, 0.08, 0.05, 0.03];

/** Pseudo-aléa stable entre 0 et 1. */
function noise(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export function buildHistory(today = new Date()): DayStat[] {
  const days: DayStat[] = [];
  for (let age = HISTORY_DAYS - 1; age >= 0; age--) {
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - age - 1);
    CHANNEL_ORDER.forEach((channel, c) => {
      const { volume, seconds, salesRate } = BASE[channel];
      const n = (k: number) => noise(age * 7 + c * 101 + k * 13);
      const growth = 1 + ((HISTORY_DAYS - age) / HISTORY_DAYS) * 0.15;
      const interactions = Math.round(volume * WEEKDAY_LOAD[date.getDay()] * growth * (0.88 + 0.24 * n(1)));
      // Incident simulé : saturation des appels entrants il y a une dizaine de jours.
      const incident = channel === "appel-entrant" && age >= 8 && age <= 12;
      days.push({
        age,
        date,
        channel,
        interactions,
        firstContact: Math.round(interactions * (0.7 + 0.1 * n(2))),
        handleSeconds: Math.round(interactions * seconds * (0.93 + 0.14 * n(3))),
        slaMet: Math.round(interactions * ((incident ? 0.74 : 0.88) + 0.08 * n(4))),
        satisfied: Math.round(interactions * ((incident ? 0.8 : 0.88) + 0.07 * n(5))),
        casesOpened: Math.round(interactions * (0.1 + 0.03 * n(6))),
        casesClosed: Math.round(interactions * (0.095 + 0.03 * n(7))),
        sales: Math.round(interactions * salesRate * (0.8 + 0.4 * n(8))),
      });
    });
  }
  return days;
}

/** Part de chaque heure dans la charge d'une journée. */
export const hourShare = (index: number) => HOUR_LOAD[index];

/** Répartition des motifs de contact ; le dernier absorbe les arrondis. */
export const REASONS: { label: string; share: number }[] = [
  { label: "Problème de connexion internet", share: 0.27 },
  { label: "Contestation de facture", share: 0.19 },
  { label: "Orange Money", share: 0.16 },
  { label: "Activation de service", share: 0.13 },
  { label: "Demande d'informations", share: 0.12 },
  { label: "Remboursement", share: 0.07 },
  { label: "Autres motifs", share: 0.06 },
];

/** Agents de test : part du volume, puis écarts à la moyenne de l'équipe. */
export const AGENTS: { name: string; team: string; share: number; pace: number; quality: number }[] = [
  { name: "Kadi Koné", team: "Front office", share: 0.16, pace: 0.92, quality: 1.04 },
  { name: "Samira Diallo", team: "Front office", share: 0.15, pace: 0.97, quality: 1.02 },
  { name: "Aya Bamba", team: "Digital", share: 0.14, pace: 1.03, quality: 1.01 },
  { name: "Serge Kouamé", team: "Front office", share: 0.13, pace: 1.24, quality: 0.94 },
  { name: "David Grasso", team: "Technique", share: 0.12, pace: 1.08, quality: 0.99 },
  { name: "Mariam Touré", team: "Digital", share: 0.11, pace: 0.95, quality: 1.03 },
  { name: "Yves N'Guessan", team: "Agence", share: 0.1, pace: 1.01, quality: 0.98 },
  { name: "Fabiola Yao", team: "Agence", share: 0.09, pace: 0.9, quality: 1.05 },
];
