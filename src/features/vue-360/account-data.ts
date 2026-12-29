/**
 * Données de test des onglets de la Vue 360° que l'API ne fournit pas encore
 * (détail de consommation, comptes Orange Money, Orange Bank et Orange Énergie).
 */
export const CONSUMPTION_TREND = [
  { label: "Nov.", internet: 8200, autres: 2100, appels: 7400 },
  { label: "Déc.", internet: 9600, autres: 4300, appels: 11200 },
  { label: "Janv.", internet: 7900, autres: 2500, appels: 8100 },
  { label: "Févr.", internet: 8800, autres: 1900, appels: 7700 },
  { label: "Mars", internet: 9400, autres: 2800, appels: 9300 },
  { label: "Avr.", internet: 10050, autres: 3300, appels: 10000 },
];

export interface AccountLine {
  id: string;
  label: string;
  detail?: string;
  /** Montant en FCFA ; négatif = débit. */
  amount: number;
}

export const CONSUMPTION_LINES: AccountLine[] = [
  { id: "forfait", label: "Forfait Mobile Pro (Oct. 2026)", amount: 15000 },
  { id: "pass-5go", label: "Achat Pass Internet 5 Go (7 jours)", amount: 2500 },
  { id: "pass-mix", label: "Pass MIX 500F", amount: 500 },
  { id: "appel", label: "Appel National 2min", amount: 500 },
];

export interface AccountSheet {
  balanceLabel: string;
  /** Solde ; absent pour Orange Money, dont le solde vient de la fiche client. */
  balance?: number;
  fields: { label: string; value: string }[];
  historyTitle: string;
  history: AccountLine[];
  trendTitle: string;
  /** Relevé de fin de mois, du plus ancien au plus récent. */
  trend: [month: string, balance: number][];
}

export const ORANGE_MONEY: AccountSheet = {
  balanceLabel: "Solde disponible",
  fields: [
    { label: "Type de compte", value: "Orange Money Premium" },
    { label: "Plafond mensuel", value: "10 000 000 FCFA" },
    { label: "Dernière transaction", value: "08.05.2026 à 10:45" },
  ],
  historyTitle: "Dernières transactions",
  history: [
    { id: "om1", label: "Recharge", detail: "08.05.2026 à 10:45", amount: 10000 },
    { id: "om2", label: "Transfert vers 07 09 00 45 67", detail: "06.05.2026 à 18:02", amount: -25000 },
    { id: "om3", label: "Paiement facture CIE", detail: "03.05.2026 à 09:17", amount: -18400 },
    { id: "om4", label: "Dépôt en agence", detail: "30.04.2026 à 14:33", amount: 60000 },
  ],
  trendTitle: "Solde en fin de mois",
  trend: [["Déc.", 38000], ["Janv.", 52500], ["Févr.", 41000], ["Mars", 64200], ["Avr.", 47800], ["Mai", 55400]],
};

export const ORANGE_BANK: AccountSheet = {
  balanceLabel: "Épargne disponible",
  balance: 150000,
  fields: [
    { label: "Offre", value: "Tik Tak Épargne" },
    { label: "Crédit en cours", value: "Aucun" },
    { label: "Date d'ouverture", value: "14.02.2024" },
  ],
  historyTitle: "Dernières opérations",
  history: [
    { id: "ob1", label: "Versement épargne", detail: "02.05.2026", amount: 20000 },
    { id: "ob2", label: "Intérêts trimestriels", detail: "31.03.2026", amount: 1250 },
    { id: "ob3", label: "Remboursement crédit Tik Tak", detail: "15.03.2026", amount: -35000 },
  ],
  trendTitle: "Épargne en fin de mois",
  trend: [["Déc.", 82000], ["Janv.", 95000], ["Févr.", 110000], ["Mars", 128750], ["Avr.", 130000], ["Mai", 150000]],
};

export const ORANGE_ENERGIE: AccountSheet = {
  balanceLabel: "Reste à payer sur le kit",
  balance: 42000,
  fields: [
    { label: "Équipement", value: "Kit solaire 50 W" },
    { label: "Échéance", value: "Mensuelle, le 05" },
    { label: "Date d'installation", value: "05.09.2025" },
  ],
  historyTitle: "Derniers paiements",
  history: [
    { id: "oe1", label: "Mensualité mai 2026", detail: "05.05.2026", amount: 6000 },
    { id: "oe2", label: "Mensualité avril 2026", detail: "05.04.2026", amount: 6000 },
    { id: "oe3", label: "Mensualité mars 2026", detail: "06.03.2026", amount: 6000 },
  ],
  trendTitle: "Reste à payer en fin de mois",
  trend: [["Déc.", 72000], ["Janv.", 66000], ["Févr.", 60000], ["Mars", 54000], ["Avr.", 48000], ["Mai", 42000]],
};
