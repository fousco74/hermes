import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** « Voir tout », « Voir détails » : action orange soulignée dans l'en-tête d'un bloc. */
export function MoreButton({ className, ...props }: ComponentProps<"button">) {
  return (
    <button
      type="button"
      className={cn(
        "shrink-0 text-xs text-brand underline underline-offset-2 transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-brand",
        className,
      )}
      {...props}
    />
  );
}
