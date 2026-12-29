/**
 * Données de test du journal, en attendant l'API d'audit (C1-ENF-21, C2-ENF-14).
 * Règle à garder côté API : ni mot de passe, ni jeton, ni donnée personnelle en clair (E11.1, E11.2) ;
 * un client n'est désigné que par son identifiant.
 */
export type LogLevel = "info" | "warning" | "error";
export type LogCategory = "connexion" | "appel" | "action" | "administration" | "api" | "systeme";

export interface LogEntry {
  id: string;
  createdAt: string;
  level: LogLevel;
  category: LogCategory;
  event: string;
  detail: string;
  /** Compte à l'origine de l'événement ; « Système » pour les traitements automatiques. */
  user: string;
  /** Adresse du poste ou du serveur source. */
  source: string;
  clientCode?: string;
  request?: { method: string; path: string; status: number; durationMs: number };
  /** Identifiant commun aux traces d'une même requête. */
  correlationId: string;
}

type Template = Pick<LogEntry, "level" | "category" | "event" | "detail"> & {
  weight: number;
  actor: "agent" | "admin" | "systeme" | "inconnu";
  onClient?: boolean;
  request?: { method: string; path: string; status: number; ms: number };
};

const TEMPLATES: Template[] = [
  { weight: 10, level: "info", category: "connexion", event: "Connexion réussie", detail: "Ouverture de session", actor: "agent" },
  { weight: 5, level: "info", category: "connexion", event: "Déconnexion", detail: "Session fermée par l'utilisateur", actor: "agent" },
  { weight: 3, level: "warning", category: "connexion", event: "Échec de connexion", detail: "Mot de passe incorrect", actor: "agent" },
  { weight: 2, level: "warning", category: "connexion", event: "Échec de connexion", detail: "Identifiant inconnu", actor: "inconnu" },
  { weight: 9, level: "info", category: "appel", event: "Appel entrant reçu", detail: "Client placé en file d'attente", actor: "systeme", onClient: true },
  { weight: 8, level: "info", category: "appel", event: "Appel entrant décroché", detail: "Mis en relation avec l'agent", actor: "agent", onClient: true },
  { weight: 7, level: "info", category: "appel", event: "Appel terminé", detail: "Raccroché par l'agent", actor: "agent", onClient: true },
  { weight: 2, level: "info", category: "appel", event: "Appel transféré", detail: "Vers l'équipe technique", actor: "agent", onClient: true },
  { weight: 3, level: "warning", category: "appel", event: "Appel abandonné", detail: "Le client a raccroché avant la prise en charge", actor: "systeme", onClient: true },
  { weight: 10, level: "info", category: "action", event: "Consultation d'une fiche client", detail: "Vue 360° ouverte", actor: "agent", onClient: true },
  { weight: 6, level: "info", category: "action", event: "Création d'un case", detail: "Nouveau case enregistré", actor: "agent", onClient: true },
  { weight: 6, level: "info", category: "action", event: "Changement de statut d'un case", detail: "En analyse → Intervention", actor: "agent", onClient: true },
  { weight: 2, level: "info", category: "action", event: "Export CSV", detail: "Liste des interactions", actor: "agent" },
  { weight: 2, level: "warning", category: "action", event: "Accès refusé", detail: "Page Paramètres non autorisée pour ce rôle", actor: "agent" },
  { weight: 2, level: "info", category: "administration", event: "Modification des paramètres", detail: "Préférences de notification", actor: "admin" },
  { weight: 1, level: "warning", category: "administration", event: "Changement de rôle", detail: "Conseiller → Superviseur", actor: "admin" },
  { weight: 9, level: "info", category: "api", event: "Lecture de la file d'attente", detail: "Réponse envoyée", actor: "agent", request: { method: "GET", path: "/api/queue", status: 200, ms: 48 } },
  { weight: 7, level: "info", category: "api", event: "Recherche de clients", detail: "Critère de recherche masqué", actor: "agent", request: { method: "GET", path: "/api/clients?q=***", status: 200, ms: 92 } },
  { weight: 5, level: "info", category: "api", event: "Mise à jour d'un case", detail: "Réponse envoyée", actor: "agent", request: { method: "PATCH", path: "/api/reclamations/[id]", status: 200, ms: 134 } },
  { weight: 2, level: "warning", category: "api", event: "Requête invalide", detail: "Champ obligatoire manquant", actor: "agent", request: { method: "POST", path: "/api/reclamations", status: 400, ms: 21 } },
  { weight: 2, level: "error", category: "api", event: "Erreur interne", detail: "Délai dépassé vers la base de données", actor: "agent", request: { method: "GET", path: "/api/stats", status: 500, ms: 5012 } },
  { weight: 3, level: "info", category: "systeme", event: "Contrôle de santé", detail: "Tous les services répondent", actor: "systeme" },
  { weight: 1, level: "info", category: "systeme", event: "Démarrage de l'application", detail: "Service prêt", actor: "systeme" },
  { weight: 2, level: "warning", category: "systeme", event: "Temps de réponse élevé", detail: "Seuil de 2 s dépassé", actor: "systeme" },
  { weight: 1, level: "error", category: "systeme", event: "Service externe indisponible", detail: "Téléphonie injoignable, nouvelle tentative prévue", actor: "systeme" },
];
const TOTAL_WEIGHT = TEMPLATES.reduce((sum, t) => sum + t.weight, 0);

const AGENTS = ["Kadi Koné", "Marc Aka", "David Grasso"];
const ADMIN = "Dorine Gambela";
const HOUR = 3_600_000;

/** Pseudo-aléa stable entre 0 et 1. */
function noise(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function pickTemplate(ratio: number): Template {
  let rest = ratio * TOTAL_WEIGHT;
  return TEMPLATES.find((t) => (rest -= t.weight) < 0) ?? TEMPLATES[0];
}

/** Trente jours d'événements, du plus récent au plus ancien. */
export function buildLogs(now = Date.now()): LogEntry[] {
  const logs: LogEntry[] = [];
  let time = now;
  for (let i = 0; ; i++) {
    const n = (k: number) => noise(i * 17 + k * 131);
    // Plus dense sur les dernières 24 h, pour que la vue par heure soit lisible.
    time -= (now - time < 24 * HOUR ? 0.6 : 2.6) * HOUR * (0.2 + 1.6 * n(1));
    if (now - time >= 30 * 24 * HOUR) return logs;

    const { level, category, event, detail, actor, onClient, request } = pickTemplate(n(2));
    const agent = Math.floor(n(3) * AGENTS.length);
    logs.push({
      level,
      category,
      event,
      detail,
      id: `log-${i}`,
      createdAt: new Date(time).toISOString(),
      user: { agent: AGENTS[agent], admin: ADMIN, systeme: "Système", inconnu: "Inconnu" }[actor],
      source: { agent: `10.20.4.${21 + agent}`, admin: "10.20.4.10", systeme: "10.20.1.5", inconnu: `10.20.9.${40 + Math.floor(n(4) * 9)}` }[actor],
      clientCode: onClient ? `CL-RT0975${8345 + Math.floor(n(5) * 12)}` : undefined,
      request: request && { method: request.method, path: request.path, status: request.status, durationMs: Math.round(request.ms * (0.7 + 0.6 * n(6))) },
      correlationId: Math.floor(n(7) * 0xffffffff).toString(16).padStart(8, "0"),
    });
  }
}
