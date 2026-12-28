import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Première ligne de chaque page (41 px) : message d'accueil ou fil d'Ariane à gauche,
 * actions globales de la page à droite (« Exporter », « + Créer… »).
 */
export default function PageHeader({
  title,
  actions,
  className,
}: {
  title?: ReactNode;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex min-h-10.25 flex-wrap items-center justify-between gap-4", className)}>
      <div className="min-w-0">{title}</div>
      {actions ? <div className="flex flex-wrap items-center gap-3">{actions}</div> : null}
    </div>
  );
}

/** Message d'accueil en Niramit SemiBold 32 px. */
export function Greeting({ children }: { children: ReactNode }) {
  return <h1 className="ml-1 font-brand text-display font-semibold text-ink">{children}</h1>;
}
