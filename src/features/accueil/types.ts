import type { ComponentType, SVGProps } from "react";

export type Channel = "appel" | "chat";

export type IconComponent = ComponentType<SVGProps<SVGSVGElement>>;

/** Carte de statistique (utilisée par le board des cases). */
export interface StatCardData {
  id: string;
  label: string;
  value: string;
  unit?: string;
  delta: string;
  deltaNote: string;
  /** Classe Tailwind de couleur pour le delta. */
  deltaClass: string;
  icon: IconComponent;
  /** Classe Tailwind de couleur de l'icône. */
  iconClass: string;
  /** Classe Tailwind de fond de la pastille d'icône. */
  iconBgClass: string;
}
