import { create } from "zustand";

export type CaseView = "liste" | "kanban" | "chronologie";

interface ReclamationUiState {
  /** Case sélectionné (panneau de détail). */
  selectedId: string | null;
  select: (id: string) => void;
  view: CaseView;
  setView: (view: CaseView) => void;
}

export const useReclamationStore = create<ReclamationUiState>((set) => ({
  selectedId: null,
  select: (id) => set({ selectedId: id }),
  view: "liste",
  setView: (view) => set({ view }),
}));
