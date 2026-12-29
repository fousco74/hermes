import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Panneau gris arrondi qui regroupe un bloc de la page (« File d'attente », « Conseiller AI »…). */
export function Panel({ className, ...props }: ComponentProps<"section">) {
  return <section className={cn("rounded-panel bg-surface", className)} {...props} />;
}

/** Carte blanche légèrement ombrée (statistiques, détail d'un case, blocs des autres pages). */
export function Card({ className, ...props }: ComponentProps<"section">) {
  return <section className={cn("rounded-panel bg-card shadow-card", className)} {...props} />;
}

/** En-tête de panneau : titre à gauche, actions (« Filtres », « Voir tout ») à droite. */
export function PanelHeader({
  title,
  actions,
  size = "heading",
  className,
}: {
  title: ReactNode;
  actions?: ReactNode;
  /** heading = 18 px, base = 16 px (formulaires). */
  size?: "heading" | "base";
  className?: string;
}) {
  return (
    <div className={cn("flex items-center justify-between gap-4", className)}>
      <h2 className={cn("font-bold text-ink", size === "heading" ? "text-heading" : "text-base")}>
        {title}
      </h2>
      {actions ? <div className="flex shrink-0 items-center gap-1">{actions}</div> : null}
    </div>
  );
}

/** Section blanche à l'intérieur d'un panneau de formulaire. */
export function FormSection({
  title,
  icon,
  children,
  className,
}: {
  title: ReactNode;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("rounded-section bg-card px-4 pb-6 sm:px-10 pt-3.5", className)}>
      <h3 className="flex items-center gap-1.25 text-base font-bold text-ink">
        {icon}
        {title}
      </h3>
      {children}
    </section>
  );
}

/** Séparateur horizontal de panneau. */
export function Divider({ className }: { className?: string }) {
  return <hr className={cn("border-0 border-t border-line", className)} />;
}
