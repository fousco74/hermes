# Inventaire des pages — Hermès (phase front)

Liste complète des pages nécessaires pour atteindre les objectifs du référentiel (`docs/referentiel-exigences.md`).
Phase actuelle : **front uniquement**, avec des **données de test**, **fidèle aux maquettes Figma**.

**Statuts :** `À faire` · `Design reçu` · `En cours` · `Fait`
**Légende des profils :**
- **CA** : conseiller agence
- **VA** : vendeur / chargé de force de vente agence
- **FR** : franchisé
- **PDV** : vendeur point de vente
- **CC** : conseiller call center
- **DIG** : conseiller digital
- **SUP** : superviseur / manager
- **SAV** : back-office SAV
- **B2B** : commercial B2B
- **ADM** : administrateur fonctionnel

## A. Accès et session

| # | Page | Route | Rôle | Profils | Lot | Exigences | Statut |
|---|---|---|---|---|---|---|---|
| 1 | Connexion | `/connexion` (actuel `/login`) | Authentification par le SSO Orange ; mot de passe applicatif en secours | Tous | L1 | C1-EF-01 | À faire |
| 2 | Double authentification | `/connexion/verification` | Saisie ou validation du second facteur | Tous | L1 | NoF03, E4.5 | À faire |
| 3 | Session terminée | `/session-terminee` | Explique la fin de session (inactivité, connexion depuis un autre poste, déconnexion) et propose de se reconnecter, sans aucune donnée client | Tous | L1 | C1-ENF-16/17/20 | À faire |
| 4 | Pages d'erreur | `/acces-refuse`, 404, erreur | Messages génériques en français, sans code technique | Tous | L1 | C1-ENF-18, NFG-034/035 | À faire |

## B. Poste de travail

| # | Page | Route | Rôle | Profils | Lot | Exigences | Statut |
|---|---|---|---|---|---|---|---|
| 5 | Accueil (poste de travail) | `/` | Point d'entrée adapté au profil : file d'attente (agence), appel en cours (CC), conversations digitales (DIG), mes cases à traiter, alertes, indicateurs du jour | Tous | L1 | FA-01, TDB-01, C1-EF-34 | En cours : maquette 416:3 appliquée ; variantes par profil à faire |

## C. Prise en charge par canal

| # | Page | Route | Rôle | Profils | Lot | Exigences | Statut |
|---|---|---|---|---|---|---|---|
| 6 | File d'attente agence | `/fil-attente` | File RightQ en temps réel (motif, attente estimée), client suivant, début et fin de prise en charge | CA, VA, FR, SUP | L1 | FA-01..03, C1-EF-26 | En cours : maquette 213:211 appliquée ; RightQ à brancher |
| 7 | Interactions digitales | `/digital` | Conversations Dimelo (réseaux sociaux, app, email) à prendre en charge, avec ouverture du contexte client ⚠ mode d'intégration Dimelo à confirmer | DIG | L1 | CDC 1.3 | À faire |

## D. Recherche

| # | Page | Route | Rôle | Profils | Lot | Exigences | Statut |
|---|---|---|---|---|---|---|---|
| 8 | Recherche client | `/vue-360` | Recherche avancée multicritères et combinée, résultats paginés, ouverture de la fiche | Tous sauf PDV | L1 | RCH-01/02, C1-EF-04..06 | En cours : recherche et aperçu des clients ; critères combinés et pagination serveur à faire |

## E. Vue 360 (fiche client)

Toutes ces pages partagent un layout commun : bandeau client persistant, onglets d'univers et panneau « interaction en cours ».
- Un univers n'apparaît que si le client détient le produit (C1-EF-10).
- Les vues détaillées (N2) s'ouvrent en panneau latéral, sans quitter la fiche (C1-EF-11).
- Changer d'onglet ne recharge que le contenu de l'onglet (C1-EF-09).

| # | Page | Route | Rôle | Profils | Lot | Exigences | Statut |
|---|---|---|---|---|---|---|---|
| 9 | Profil client | `/vue-360/[id]/profil` | Données communes à tous les univers : identité B2C/B2B, pièces, contacts, adresses, GED, utilisateur de la ligne, scoring client, notifications, litiges | Tous sauf PDV | L1 | INF-01..04, C1-EF-12/13 | À faire |
| 10 | Mobile & Internet | `/vue-360/[id]/mobile-internet` | Offres, contrats (prépayé, postpayé, fixe, internet, TV/fibre), facturation, consommations, recharges, scoring, QoS, équipement, historiques, actions FOE, commandes en cours | Tous sauf PDV (PDV : actions limitées) | L1 | MI-01..10 | En cours : maquette 478:393 appliquée (onglet de `/vue-360/[id]`) ; détail de consommation en données de test |
| 11 | Orange Money | `/vue-360/[id]/orange-money` | Compte et KYC, transactions, carte VISA, CIE/Sodeci, compte distributeur, actions FOE OM | CA, VA, CC | L1 | OM-01..08 | En cours : onglet provisoire en données de test |
| 12 | Orange Bank (TikTak) | `/vue-360/[id]/orange-bank` | Compte, épargne, prêts, carte, incidents (débité non crédité), éligibilité | CA, VA, CC | L1 | OB-01..07 | En cours : onglet provisoire en données de test |
| 13 | Orange Énergie | `/vue-360/[id]/orange-energie` | Contrat de financement, équipements, échéancier, paiements, statut, blocage et réactivation | CA, VA, CC | L1 | OE-01..09 | En cours : onglet provisoire en données de test |
| 14 | Historique client | `/vue-360/[id]/historique` | Interactions, cases, commandes et actes de gestion consolidés ; filtres par type, date et canal ; export | Tous sauf PDV | L1 | C1-EF-24, INT-02, CAS-03 | À faire |

## F. Interactions et cases

| # | Page | Route | Rôle | Profils | Lot | Exigences | Statut |
|---|---|---|---|---|---|---|---|
| 15 | Journal des interactions | `/interactions` | Interactions du conseiller (de l'équipe pour SUP), filtres, reprise d'une interaction | Tous sauf PDV | L1 | C1-EF-22/24 | En cours : indicateurs, graphiques, tableau triable et export CSV ; reprise d'une interaction à faire |
| 16 | Cases (corbeilles) | `/cases` (ex-`/reclamations`, redirigée) | Corbeilles de traitement et cases assignés ; vues liste et kanban ; filtres par statut, priorité, SLA en risque | CA, CC, SAV, SUP | L1 | C1-EF-23, CAS-02/03 | En cours : maquettes 495:870 (liste) et 348:40 (Kanban) appliquées ; filtres priorité et SLA à faire |
| 17 | Détail d'un case | `/cases/[id]` | Qualification, chronologie, interactions rattachées, résumé, SLA, pièces jointes ; requalifier, relancer (Outlook), escalader, clôturer | CA, CC, SAV, SUP | L1 | CAS-04..08 | À faire |

## G. Actions FOE

| # | Page | Route | Rôle | Profils | Lot | Exigences | Statut |
|---|---|---|---|---|---|---|---|
| 18 | Validations en attente | `/validations` | Actions sensibles en attente d'un second validateur : approuver, ou refuser avec motif | SUP, habilités | L1 | C1-ENF-19 | À faire |

## H. Prise de commande

| # | Page | Route | Rôle | Profils | Lot | Exigences | Statut |
|---|---|---|---|---|---|---|---|
| 19 | Nouvelle commande | `/vue-360/[id]/commande/nouvelle` | Parcours par étapes : catalogue filtré selon l'éligibilité, options, compte de facturation, récapitulatif, confirmation. Variantes : mobile prépayé/postpayé, B2B flotte, fixe, internet, Orange Money, Énergie | VA, FR, PDV, CC | L2 | PDC-01..06/10/11, C1-EF-18..20 | À faire |
| 20 | Création client | `/clients/nouveau` | Nouveau client et compte de facturation avant commande | VA, FR, CC | L2 | PDC-07 | À faire |
| 21 | Modification client / facturation | `/vue-360/[id]/profil/modifier` | Modifier le client ou son compte de facturation | VA, FR, CC | L2 | PDC-08/09 | À faire |
| 22 | Commandes | `/commandes`, `/commandes/[id]` | Commandes en cours et suivi étape par étape en temps réel | VA, FR, CC, SUP | L2 | C1-EF-21 | À faire |

## I. Collaboration et notifications

| # | Page | Route | Rôle | Profils | Lot | Exigences | Statut |
|---|---|---|---|---|---|---|---|
| 23 | Chat communautaire | `/chat` | Espaces par thème, messages directs, recherche par mot-clé, sollicitation d'un expert (remplace le chat client ↔ agent du prototype) | CA, VA, FR, CC, SUP | L1 | CHT-01..03, C1-EF-33 | À faire |
| 24 | Notifications | `/notifications` | Historique des notifications : cases assignés, alertes SLA, statuts de commande, messages du superviseur. Un menu déroulant les reprend dans l'en-tête. | Tous | L1 | C1-EF-34 | À faire |

## J. Pilotage

| # | Page | Route | Rôle | Profils | Lot | Exigences | Statut |
|---|---|---|---|---|---|---|---|
| 25 | Mes indicateurs | `/tableau-de-bord` | DMT, nombre d'interactions, ventes, objectifs personnels | CA, VA, FR, CC | L1 | TDB-01 | À faire |
| 26 | Supervision temps réel | `/supervision` | Par agence ou global : charge de file, attente moyenne, clients traités, taux de résolution, motifs, alertes de dérive, succès et échecs FOE | SUP | L1 | TDB-02/04, C1-EF-32, C1-ENF-51 | À faire |
| 27 | Objectifs et rapports | `/supervision/rapports` | Réalisations comparées aux objectifs par période et par canal, qualité, SLA, exports CSV et PDF | SUP | L1 | TDB-03, C1-EF-35 | À faire |

## K. Assistance augmentée

| # | Page | Route | Rôle | Profils | Lot | Exigences | Statut |
|---|---|---|---|---|---|---|---|
| 28 | Base de connaissance | `/assistance` | Recherche d'une procédure en langage naturel (Yelen), assistance guidée par arbre de décision | CA, VA, CC | L3 | C2-EF-27/28, C1-EF-31 | À faire |

## L. Administration

| # | Page | Route | Rôle | Profils | Lot | Exigences | Statut |
|---|---|---|---|---|---|---|---|
| 29 | Utilisateurs | `/admin/utilisateurs` | Comptes, statuts, dernière connexion, suspension des comptes dormants, export CSV/XLSX | ADM | L1 | E6.4, E6.5 | À faire |
| 30 | Profils et habilitations | `/admin/profils` | Droits par univers, par action et par niveau de données ; création à partir des droits existants ; matrice SoD | ADM | L1 | C1-EF-02, E6.1..6.3 | À faire |
| 31 | Règles FOE | `/admin/regles-foe` | Catalogue des actions, activation, quotas (jour, semaine, mois × login, MSISDN), nombre de clics maximal, action sensible (4 yeux) | ADM | L1 | C1-EF-15, C1-ENF-19 | À faire |
| 32 | Qualifications et acheminement | `/admin/qualifications` | Arborescence sujet → catégorie → motif → sous-motif, corbeilles, règles de routage, SLA par type | ADM | L1 | C1-EF-23, CAS-02 | À faire |
| 33 | Paramètres et libellés | `/admin/parametres` | Timeout, délais d'appel aux API, seuils d'alerte, libellés ; import et export de la configuration | ADM | L1 | C1-ENF-22, NFG-011/032 | À faire |
| 34 | Journal d'audit | `/admin/audit` | Consultation en lecture seule (qui, quoi, quand, poste, client), filtres, export | ADM sécurité | L1 | C1-ENF-21, E11.1..3, NFG-031/037 | En cours sur `/logs` (données de test) : indicateurs, filtres, détail, export CSV tracé ; API d'audit et transmission au SIEM à faire |
| 35 | État du système | `/admin/etat-systeme` | Santé de l'application et de ses dépendances (Chantier 2, Genesys, RightQ, SSO, IA) : OK, dégradé ou KO | ADM, exploitants | L1 | C1-ENF-49, NFG-070 | À faire |

## M. Compte

| # | Page | Route | Rôle | Profils | Lot | Exigences | Statut |
|---|---|---|---|---|---|---|---|
| 36 | Mon compte | `/mon-compte` (actuel `/parametres`) | Informations personnelles, profil, préférences d'affichage | Tous | L1 | — | À faire |

## Éléments d'interface transverses (à concevoir, ce ne sont pas des pages)

| Élément | Rôle | Exigences |
|---|---|---|
| Shell : barre de navigation et rail d'outils | Menu filtré par profil ; **recherche rapide permanente** (rail + Ctrl+K) ; notifications ; profil. **Fait** (design Figma) ; notifications en données de test | C1-EF-07, C1-ENF-18 |
| Bandeau client persistant | Nom, MSISDN, segment, statut, badges d'alerte (impayé, suspension, réclamation, VIP, risque) | C1-EF-12/13 |
| Alerte d'appel entrant / client appelé | Remontée de fiche depuis Genesys (CTI) ou RightQ, avec ouverture de la fiche | CTI-01, FA-02 |
| Panneau « interaction en cours » et modale de clôture | Motif, notes, clôture avec motif de résolution | INT-01/03 |
| Modale d'action FOE | Confirmation → en cours → succès / échec (actions correctives : réessayer, escalader, créer un case) / **statut à vérifier** | C1-EF-14..17, C1-ENF-15 |
| Demande de validation (4 yeux) | Envoi d'une action sensible à un validateur | C1-ENF-19 |
| Création de case | Qualification multi-niveaux, priorité, pièces jointes. **En cours** : page `/cases/nouveau` au design Figma ; seuls client, objet, description et canal sont enregistrés par l'API actuelle | CAS-01 |
| Panneaux de détail N2 | Contrat, facture, transaction, prêt, échéancier, équipement… | C1-EF-11 |
| Avertissement d'expiration de session | Compte à rebours de 2 min avec bouton de prolongation | C1-EF-03, C1-ENF-17 |
| États de module | Chargement, vide, module indisponible, délai dépassé (relancer ou annuler) | C1-ENF-05/10 |
| Export | Choix du format CSV ou PDF | C1-EF-35 |
| Panneaux IA (L3) | Résumé, assistant conversationnel avec citations, scripts adaptatifs, scores | C1-EF-27..30 |

## Correspondance avec le prototype actuel

| Route actuelle | Devient |
|---|---|
| `/login` | `/connexion` |
| `/` | `/` (refonte par profil) |
| `/fil-attente` | conservée |
| `/interactions` | conservée |
| `/vue-360` | recherche client |
| `/vue-360/[id]` | sous-routes d'univers |
| `/reclamations` | `/cases` (**fait**, redirection temporaire) |
| `/historique` | `/vue-360/[id]/historique` |
| `/chat` | chat communautaire (contenu différent) |
| `/tableau-de-bord` | mes indicateurs (+ `/supervision`) |
| `/logs` | `/admin/audit` |
| `/parametres` | `/mon-compte` + `/admin/parametres` |
| `/services` | **à supprimer** (aucune exigence ne la couvre) ; le catalogue d'offres arrive avec la prise de commande (L2) |

## Design system (maquettes Figma Hermès)

Référence : écrans Hermès du fichier Figma `gXTW8jdczkEi4ll9MQawy8`, sans filigrane. Ils remplacent l'ancien style « App-Sign ».

| Écran Figma | Page |
|---|---|
| `416:3` Accueil | `/` |
| `478:393` Vue 360° | `/vue-360/[id]`, onglet Mobile & Internet |
| `188:5` Vue 360° (série ancienne) | `/vue-360/[id]`, onglet Synthèse |
| `495:870` Cases | `/cases`, vue liste |
| `348:40` Réclamations (série ancienne) | `/cases`, vue Kanban |
| `213:211` Accueil (série ancienne) | `/fil-attente` |

La série récente fixe le shell ; les écrans anciens ne servent que pour leur contenu.

- **Tokens** : `src/styles/theme.css` (palette, puis tokens sémantiques `@theme`, dégradés).
- **Icônes** : `src/components/icons.tsx` (tracés Figma, couleur `currentColor`). **Images** : `public/images/`.
- **Shell** : `src/components/layout/` (Sidebar, Header, HeaderSearch, PageActions, PageHeader).
- **Composants** : `src/components/ui/` (Button, Panel/Card, StatCard, StatusBadge, Gauge, Pagination, ActionTile, Donut, Dropdown, champs…).
- **Blocs métier partagés** : `src/features/appel/` (barre, panneau, encadré et bulle d'appel), `src/features/conseiller-ai/`, `ClientBanner` (`src/features/vue-360/`).
- **Graphiques et tableaux** : `src/components/ui/chart.tsx` (Recharts), `src/components/ui/data-table.tsx` (TanStack Table v9), couleurs `--color-chart-*`.
- **Écrans** : toutes les pages existantes s'adaptent de 320 à 2560 px (menu coulissant sur téléphone, tableaux en cartes).
