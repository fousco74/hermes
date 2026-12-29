import { QueueChannel } from "@prisma/client";

/** File d'attente d'exemple : partagée par `db:seed` et `db:demo-calls`. */
export const QUEUE: { code: string; position: number; channel: QueueChannel; reason: string; waitTime: string }[] = [
  { code: "CL-RT09758356", position: 1, channel: QueueChannel.APPEL, reason: "Problème de connexion internet", waitTime: "05:10" },
  { code: "CL-RT09758349", position: 2, channel: QueueChannel.APPEL, reason: "Demande de remboursement", waitTime: "04:22" },
  { code: "CL-RT09758352", position: 3, channel: QueueChannel.APPEL, reason: "Transfert Orange Money non reçu", waitTime: "03:58" },
  { code: "CL-RT09758355", position: 4, channel: QueueChannel.CHAT, reason: "Activation de service", waitTime: "03:40" },
  { code: "CL-RT09758347", position: 5, channel: QueueChannel.APPEL, reason: "Facture incorrecte", waitTime: "03:05" },
  { code: "CL-RT09758350", position: 6, channel: QueueChannel.APPEL, reason: "Demande d'informations", waitTime: "02:48" },
  { code: "CL-RT09758353", position: 7, channel: QueueChannel.APPEL, reason: "Carte SIM bloquée", waitTime: "02:15" },
  { code: "CL-RT09758348", position: 8, channel: QueueChannel.CHAT, reason: "Changement de forfait", waitTime: "01:30" },
  { code: "CL-RT09758354", position: 9, channel: QueueChannel.APPEL, reason: "Panne de la Box Internet", waitTime: "00:55" },
  { code: "CL-RT09758351", position: 10, channel: QueueChannel.APPEL, reason: "Contestation de facture", waitTime: "00:20" },
];

/** Clients de la file ayant déjà appelé plusieurs fois aujourd'hui (alerte « Rappel »). */
export const REPEAT_TODAY: { code: string; reason: string; minutesAgo: number[] }[] = [
  { code: "CL-RT09758356", reason: "Problème de connexion internet", minutesAgo: [240, 95, 18] },
  { code: "CL-RT09758349", reason: "Demande de remboursement", minutesAgo: [180, 40] },
];
