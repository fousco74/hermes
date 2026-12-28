import { create } from "zustand";

interface CallUiState {
  muted: boolean;
  onHold: boolean;
  toggleMuted: () => void;
  toggleHold: () => void;
  reset: () => void;
}

/** État des commandes d'appel, partagé entre la barre de l'accueil, la Vue 360° et la bulle flottante. */
export const useCallStore = create<CallUiState>((set) => ({
  muted: false,
  onHold: false,
  toggleMuted: () => set((s) => ({ muted: !s.muted })),
  toggleHold: () => set((s) => ({ onHold: !s.onHold })),
  reset: () => set({ muted: false, onHold: false }),
}));
