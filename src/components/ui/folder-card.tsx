import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type FolderTone = "yellow" | "pink" | "teal";

const TONES: Record<FolderTone, string> = {
  yellow: "text-folder-yellow",
  pink: "text-folder-pink",
  teal: "text-folder-teal",
};

/**
 * Carte en forme de dossier (onglet en haut à gauche), 245 × 221 px en maquette.
 * La forme reprend le tracé Figma ; elle garde ses proportions quand la carte s'élargit.
 */
export function FolderCard({
  tone,
  children,
  className,
}: {
  tone: FolderTone;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("relative aspect-245/221 min-w-0", className)}>
      <svg
        aria-hidden="true"
        viewBox="4 4 245 221"
        className={cn("absolute inset-0 size-full overflow-visible drop-shadow-folder", TONES[tone])}
      >
        {/* Tracé d'origine retourné horizontalement, comme dans la maquette. */}
        <path
          transform="matrix(-1 0 0 1 253 0)"
          fill="currentColor"
          d="M4 84.2728C4 73.2271 12.9543 64.2727 24 64.2727H54.9563C66.002 64.2727 74.9563 55.3184 74.9563 44.2727V24C74.9563 12.9543 83.9106 4 94.9563 4H229C240.046 4 249 12.9543 249 24V205C249 216.046 240.046 225 229 225H24C12.9543 225 4 216.046 4 205V84.2728Z"
        />
      </svg>
      <div className="relative size-full">{children}</div>
    </div>
  );
}
