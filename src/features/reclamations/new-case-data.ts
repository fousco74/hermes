/**
 * Données de test du formulaire « Créer un case » (phase front).
 * Référentiels à brancher plus tard : arbre de qualification, corbeilles, annuaire des agents.
 */

export type CaseType = "reclamation" | "demande" | "derangement";
export type ProcessingMode = "individuel" | "sequentiel" | "parallele";
export type AssigneeRole = "responsable" | "contributeur" | "observateur";

export const CASE_TYPES: { value: CaseType; label: string }[] = [
  { value: "reclamation", label: "Réclamation" },
  { value: "demande", label: "Demande" },
  { value: "derangement", label: "Dérangement" },
];

export const ASSIGNEE_ROLES: { value: AssigneeRole; label: string }[] = [
  { value: "responsable", label: "Responsable" },
  { value: "contributeur", label: "Contributeur" },
  { value: "observateur", label: "Observateur" },
];

export interface QualificationNode {
  id: string;
  label: string;
  children?: QualificationNode[];
}

/** Arbre Sujet → Catégorie → Motif. */
export const QUALIFICATIONS: QualificationNode[] = [
  {
    id: "facturation",
    label: "Facturation",
    children: [
      {
        id: "contestation",
        label: "Contestation de facture",
        children: [
          { id: "montant-errone", label: "Montant erroné" },
          { id: "double-facturation", label: "Double facturation" },
        ],
      },
      {
        id: "paiement",
        label: "Paiement",
        children: [
          { id: "paiement-non-pris", label: "Paiement non pris en compte" },
          { id: "echeancier", label: "Demande d'échéancier" },
        ],
      },
    ],
  },
  {
    id: "orange-money",
    label: "Orange Money",
    children: [
      {
        id: "transfert",
        label: "Transfert",
        children: [
          { id: "transfert-non-recu", label: "Transfert non reçu" },
          { id: "mauvais-numero", label: "Envoi au mauvais numéro" },
        ],
      },
      {
        id: "retrait",
        label: "Retrait",
        children: [
          { id: "debit-sans-retrait", label: "Compte débité sans retrait" },
          { id: "code-bloque", label: "Code secret bloqué" },
        ],
      },
    ],
  },
  {
    id: "internet",
    label: "Internet et fibre",
    children: [
      {
        id: "coupure",
        label: "Coupure de service",
        children: [
          { id: "coupure-totale", label: "Coupure totale" },
          { id: "connexion-instable", label: "Connexion instable" },
        ],
      },
      {
        id: "debit",
        label: "Débit",
        children: [{ id: "debit-insuffisant", label: "Débit insuffisant" }],
      },
    ],
  },
];

export const CASE_BASKETS: { id: string; label: string }[] = [
  { id: "n1-front-office", label: "Front office N1" },
  { id: "facturation-mobile", label: "Facturation mobile" },
  { id: "derangements-fibre", label: "Dérangements fibre" },
  { id: "orange-money", label: "Orange Money" },
  { id: "support-n2", label: "Support technique N2" },
];

export interface DirectoryAgent {
  id: string;
  name: string;
  team: string;
  online: boolean;
}

/** Annuaire des agents pouvant intervenir sur un case. */
export const DIRECTORY: DirectoryAgent[] = [
  { id: "a1", name: "Awa Koné", team: "Facturation mobile", online: true },
  { id: "a2", name: "Yao Kouassi", team: "Facturation mobile", online: true },
  { id: "a3", name: "Mariam Traoré", team: "Front office N1", online: false },
  { id: "a4", name: "Serge Bamba", team: "Dérangements fibre", online: false },
  { id: "a5", name: "Inès Diallo", team: "Dérangements fibre", online: true },
  { id: "a6", name: "Fatou Sylla", team: "Orange Money", online: true },
  { id: "a7", name: "Hervé Aka", team: "Support technique N2", online: false },
];

/** Pièces jointes : formats et taille acceptés. */
export const ATTACHMENT_ACCEPT = ".pdf,.jpg,.jpeg,.png,.doc,.docx,.xls,.xlsx";
export const ATTACHMENT_MAX_BYTES = 10 * 1024 * 1024;
