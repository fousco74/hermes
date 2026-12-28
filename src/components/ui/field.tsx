import type { ComponentProps, ReactNode } from "react";
import { ChevronDownIcon } from "@/components/icons";
import { cn } from "@/lib/utils";

/** Libellé de champ, avec mention facultative « (Optionnel) ». */
export function FieldLabel({
  children,
  optional = false,
  htmlFor,
  className,
}: {
  children: ReactNode;
  optional?: boolean;
  htmlFor?: string;
  className?: string;
}) {
  return (
    <label htmlFor={htmlFor} className={cn("block text-sm text-ink", className)}>
      {children}
      {optional ? (
        <>
          {" "}
          <span className="text-caption text-muted-soft">(Optionnel)</span>
        </>
      ) : null}
    </label>
  );
}

const FIELD_BASE =
  "w-full rounded-field text-sm text-ink shadow-field outline-none placeholder:text-subtle focus-visible:ring-2 focus-visible:ring-brand/40 aria-invalid:ring-2 aria-invalid:ring-danger/60";

/** Fond du champ : gris dans une section blanche (maquette), blanc posé sur un panneau gris. */
type FieldSurface = "surface" | "card";

const SURFACES: Record<FieldSurface, string> = {
  surface: "bg-surface",
  card: "bg-card",
};

export function TextInput({
  className,
  surface = "surface",
  ...props
}: ComponentProps<"input"> & { surface?: FieldSurface }) {
  return <input className={cn(FIELD_BASE, SURFACES[surface], "h-8.75 px-3", className)} {...props} />;
}

export function TextArea({
  className,
  surface = "surface",
  ...props
}: ComponentProps<"textarea"> & { surface?: FieldSurface }) {
  return (
    <textarea className={cn(FIELD_BASE, SURFACES[surface], "resize-y px-3 py-2.5", className)} {...props} />
  );
}

/** Message d'erreur sous un champ (relié via `aria-describedby`). */
export function FieldError({ id, children }: { id: string; children?: ReactNode }) {
  if (!children) return null;
  return (
    <p id={id} className="mt-1 text-xs text-danger">
      {children}
    </p>
  );
}

/**
 * Liste déroulante native stylée.
 * - default : 35 px, fond gris (« Sélectionner un dossier existant »)
 * - alt     : 46 px, fond bleu-gris, à côté d'une ligne éditable (« Sélectionner un rôle »)
 */
export function SelectField({
  variant = "default",
  className,
  children,
  ...props
}: ComponentProps<"select"> & { variant?: "default" | "alt" }) {
  return (
    <div className={cn("relative inline-flex", className)}>
      <select
        className={cn(
          "w-full cursor-pointer appearance-none rounded-field border-[0.5px] border-field-border pl-3 pr-9 text-sm text-ink outline-none",
          "focus-visible:ring-2 focus-visible:ring-brand/40 disabled:cursor-not-allowed disabled:text-subtle",
          variant === "default" ? "h-8.75 bg-surface" : "h-11.5 bg-field-alt",
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDownIcon className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-ink" />
    </div>
  );
}
