import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** Bouton rond blanc ne contenant qu'une icône (32 px en maquette). Un `aria-label` est requis. */
export function IconButton({
  className,
  type = "button",
  ...props
}: ComponentProps<"button"> & { "aria-label": string }) {
  return (
    <button
      type={type}
      className={cn(
        "grid size-8 shrink-0 place-items-center rounded-full bg-card transition-colors hover:bg-surface",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
        className,
      )}
      {...props}
    />
  );
}
