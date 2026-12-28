/** Données de test du shell (à remplacer par l'API de notifications et la messagerie). */

export interface ShellNotification {
  id: string;
  title: string;
  detail: string;
  time: string;
  unread: boolean;
}

export const NOTIFICATIONS: ShellNotification[] = [
  {
    id: "n1",
    title: "Case escaladé",
    detail: "RCLM-6789-00412 est passé en intervention N2.",
    time: "Il y a 5 min",
    unread: true,
  },
  {
    id: "n2",
    title: "SLA bientôt dépassé",
    detail: "RCLM-6789-00398 : il reste 2 h avant l'échéance.",
    time: "Il y a 40 min",
    unread: true,
  },
  {
    id: "n3",
    title: "Nouvelle consigne",
    detail: "Script mis à jour pour les réclamations Orange Money.",
    time: "Hier",
    unread: false,
  },
];

/** Messages non lus de la messagerie entre conseillers. */
export const UNREAD_MESSAGES = 2;
