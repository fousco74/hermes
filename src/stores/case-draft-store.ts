import { create } from "zustand";

/**
 * Brouillons de création de case, gardés en mémoire pendant la session uniquement
 * (rien n'est écrit dans le navigateur : les données client restent hors du stockage local).
 */
export interface CaseDraft<V> {
  id: string;
  title: string;
  savedAt: string;
  values: V;
}

interface CaseDraftState {
  drafts: CaseDraft<unknown>[];
  /** Crée ou remplace un brouillon ; renvoie son identifiant. */
  save: (draft: Omit<CaseDraft<unknown>, "id" | "savedAt"> & { id?: string }) => string;
  remove: (id: string) => void;
}

export const useCaseDraftStore = create<CaseDraftState>((set) => ({
  drafts: [],
  save: ({ id, title, values }) => {
    const draftId = id ?? Math.random().toString(36).slice(2);
    const savedAt = new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
    set((state) => ({
      drafts: [
        { id: draftId, title, savedAt, values },
        ...state.drafts.filter((d) => d.id !== draftId),
      ],
    }));
    return draftId;
  },
  remove: (id) => set((state) => ({ drafts: state.drafts.filter((d) => d.id !== id) })),
}));
