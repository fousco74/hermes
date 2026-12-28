/** Réponses de test du conseiller AI (phase front) : à remplacer par le service d'assistance. */
export interface Suggestion {
  label: string;
  reply: string;
}

export interface AdvisorScript {
  title: string;
  placeholder: string;
  suggestions: Suggestion[];
  /** Analyse affichée d'emblée (demande détectée pendant l'appel). */
  analysis?: { request: string; findings: string[] };
}

export const FALLBACK_REPLY =
  "Réponse de démonstration : le conseiller AI n'est pas encore connecté. Utilisez les propositions d'actions pour voir un exemple.";

export const ACCUEIL_ADVISOR: AdvisorScript = {
  title: "Conseiller Hermès AI",
  placeholder: "Demander à Hermès AI",
  suggestions: [
    {
      label: "Rembourser crédit",
      reply: "Vérifiez d'abord le montant débité, puis créez un case « Remboursement » avec la date et l'heure du débit.",
    },
    {
      label: "Consulter la facturation",
      reply: "Ouvrez la Vue 360°, onglet Mobile & Internet : le détail de la consommation mensuelle y est affiché par poste.",
    },
    {
      label: "Vérifier consommation & SVA",
      reply: "Comparez les achats de pass et les services à valeur ajoutée du mois avec ceux du mois précédent.",
    },
  ],
  analysis: {
    request: "Contestation d'un montant de facturation inhabituel.",
    findings: [
      "Facture récente supérieure à la précédente.",
      "Historique de consommation disponible.",
      "Aucune réclamation identique clôturée récemment.",
    ],
  },
};

export const VUE_360_ADVISOR: AdvisorScript = {
  title: "Conseiller AI",
  placeholder: "Demander à conseiller AI",
  suggestions: [
    {
      label: "Requalification",
      reply: "Le motif annoncé est un problème de connexion : requalifiez l'interaction en « Internet > Débit > Instabilité ».",
    },
    {
      label: "Consulter la facturation",
      reply: "Les postes Internet et Appels expliquent la facture du mois. Le détail est dans « Consommation mensuelle ».",
    },
  ],
};

export const CASES_ADVISOR: AdvisorScript = {
  title: "Conseiller AI",
  placeholder: "Demander à conseiller AI",
  suggestions: [
    {
      label: "Clôturer des cases",
      reply: "Commencez par les cases au statut Résolution : confirmez la solution avec le client avant la clôture.",
    },
    {
      label: "Traiter les cases urgents",
      reply: "Priorisez les cases au statut Intervention, puis ceux dont la jauge SLA est rouge ou orange.",
    },
  ],
};
