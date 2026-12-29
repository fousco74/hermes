import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/**
 * Boutons du design system Hermès (rayon 10 px).
 * - primary   : action principale (dégradé orange, ex. « Client suivant »)
 * - secondary : action courante (gris clair)
 * - ghost     : action discrète sans fond (ex. « Filtres »)
 * - outline   : action secondaire mise en avant (contour orange, ex. « Créer un case »)
 * - light     : bouton blanc posé sur un panneau gris (ex. « Actualiser »)
 * - dark      : sélecteur sur fond coloré (ex. période « Ce mois-ci »)
 * - success   : état réalisé (ex. « Pris en charge »)
 * - take      : prise en charge d'un client (vert très clair)
 * - cancel    : abandon d'une saisie (fond gris, texte orange, ex. « Annuler »)
 *
 * `cn()` ne fusionne pas les classes Tailwind : pour changer une couleur ou une taille de texte,
 * ajouter une variante ici plutôt que de surcharger via `className`.
 */
export type ButtonVariant =
  | "primary"
  | "secondary"
  | "cancel"
  | "ghost"
  | "outline"
  | "light"
  | "dark"
  | "success"
  | "take";

/** sm = 28 px, md = 35 px, lg = 39 px, xl = 43 px de haut (barre d'actions des pages),
 * panel = 56 px (panneau d'appel vertical). */
export type ButtonSize = "sm" | "md" | "lg" | "xl" | "panel";

const VARIANTS: Record<ButtonVariant, string> = {
  primary: "bg-gradient-brand text-white hover:opacity-90",
  secondary: "bg-surface text-ink hover:bg-line/70",
  cancel: "bg-surface text-brand hover:bg-line/70",
  ghost: "text-ink hover:bg-surface",
  outline: "border border-brand bg-gradient-soft text-brand hover:bg-none hover:bg-brand-soft",
  light: "bg-card text-muted shadow-card hover:bg-row",
  dark: "bg-ink text-white hover:bg-ink/85",
  success: "bg-success text-white hover:bg-success/90",
  take: "bg-success-faint text-success-strong shadow-card hover:bg-success-tint",
};

const SIZES: Record<ButtonSize, string> = {
  sm: "h-7 pointer-coarse:h-9 gap-0.75 rounded-chip px-2",
  md: "h-8.75 rounded-field gap-1.25 px-4",
  lg: "h-9.75 rounded-field gap-1.5 px-4",
  xl: "h-10.75 rounded-field gap-1.5 px-3.5",
  panel: "h-14 rounded-panel px-2",
};

/** Taille de texte par défaut de chaque hauteur (12, 14, 16 et 14 px). */
const TEXT_SIZES: Record<ButtonSize, string> = {
  sm: "text-xs",
  md: "text-sm",
  lg: "text-base",
  xl: "text-sm",
  panel: "text-xs",
};

export function buttonClasses({
  variant = "secondary",
  size = "md",
  textSize,
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Remplace la taille de texte par défaut (ex. `text-caption` pour le sélecteur de période). */
  textSize?: string;
  className?: string;
} = {}): string {
  return cn(
    "inline-flex shrink-0 items-center justify-center whitespace-nowrap leading-none transition",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
    "disabled:pointer-events-none disabled:opacity-50",
    VARIANTS[variant],
    SIZES[size],
    textSize ?? TEXT_SIZES[size],
    className,
  );
}

type StyleProps = { variant?: ButtonVariant; size?: ButtonSize };

export function Button({
  variant,
  size,
  className,
  type = "button",
  ...props
}: ComponentProps<"button"> & StyleProps) {
  return <button type={type} className={buttonClasses({ variant, size, className })} {...props} />;
}

export function ButtonLink({
  variant,
  size,
  className,
  ...props
}: ComponentProps<typeof Link> & StyleProps) {
  return <Link className={buttonClasses({ variant, size, className })} {...props} />;
}
