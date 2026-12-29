"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

const VIEWPORT_MARGIN = 8;

/** Décale le panneau s'il dépasse d'un bord de l'écran (petits écrans). */
function keepInViewport(panel: HTMLDivElement | null) {
  if (!panel) return;
  const { left, right } = panel.getBoundingClientRect();
  const max = document.documentElement.clientWidth - VIEWPORT_MARGIN;
  const shift = left < VIEWPORT_MARGIN ? VIEWPORT_MARGIN - left : Math.min(0, max - right);
  if (shift) panel.style.translate = `${shift}px 0`;
}

/**
 * Menu déroulant minimal : bouton déclencheur + panneau.
 * Se ferme au clic extérieur, avec Échap, ou via la fonction `close` passée aux enfants.
 */
export function Dropdown({
  trigger,
  triggerClassName,
  triggerLabel,
  children,
  align = "end",
  panelClassName,
}: {
  trigger: ReactNode;
  triggerClassName?: string;
  /** Libellé accessible si le déclencheur n'a pas de texte visible. */
  triggerLabel?: string;
  children: (close: () => void) => ReactNode;
  align?: "start" | "end";
  panelClassName?: string;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-label={triggerLabel}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
        className={triggerClassName}
      >
        {trigger}
      </button>
      {open ? (
        <div
          id={panelId}
          ref={keepInViewport}
          className={cn(
            "absolute top-full z-40 mt-2 min-w-48 max-w-[calc(100vw-1rem)] rounded-field bg-card p-1 shadow-popover",
            align === "end" ? "right-0" : "left-0",
            panelClassName,
          )}
        >
          {children(() => setOpen(false))}
        </div>
      ) : null}
    </div>
  );
}

/** Option d'un menu déroulant. */
export function DropdownItem({
  children,
  onSelect,
  selected = false,
  tone = "default",
  className,
}: {
  children: ReactNode;
  onSelect: () => void;
  selected?: boolean;
  /** danger : action destructrice ou de sortie (ex. « Se déconnecter »). */
  tone?: "default" | "danger";
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={cn(
        "flex w-full items-center gap-2 rounded-chip px-3 py-2 text-left text-sm transition-colors hover:bg-surface pointer-coarse:py-3",
        tone === "danger" ? "text-danger" : selected ? "font-bold text-brand" : "text-ink",
        className,
      )}
    >
      {children}
    </button>
  );
}
