import { create } from "zustand";

/** Onglets de la Vue 360°. */
export type ProfileTab = "synthese" | "mobile-internet" | "orange-money" | "orange-bank" | "orange-energie";

/** Un onglet, ou une vue détaillée ouverte depuis « Voir tout » / « Voir détails ». */
export type ProfileView = ProfileTab | "services" | "consommation" | "interactions" | "cases";

interface ProfileTabState {
  view: ProfileView;
  /** Dernier onglet ouvert : cible du bouton « Retour » d'une vue détaillée. */
  tab: ProfileTab;
  setView: (view: ProfileView) => void;
}

const TABS: ProfileView[] = ["synthese", "mobile-internet", "orange-money", "orange-bank", "orange-energie"];

export const useProfileTabStore = create<ProfileTabState>((set) => ({
  view: "synthese",
  tab: "synthese",
  setView: (view) => set(TABS.includes(view) ? { view, tab: view as ProfileTab } : { view }),
}));
