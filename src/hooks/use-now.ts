"use client";

import { useSyncExternalStore } from "react";

const subscribe = (notify: () => void) => {
  const id = window.setInterval(notify, 1000);
  return () => window.clearInterval(id);
};

/** Heure courante en secondes (rafraîchie chaque seconde), `null` pendant le rendu serveur. */
export function useNow(): number | null {
  return useSyncExternalStore(
    subscribe,
    () => Math.floor(Date.now() / 1000),
    () => null,
  );
}
