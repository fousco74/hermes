"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface Choice<T extends string> {
  value: T;
  label: string;
  icon?: ReactNode;
  /** Couleur du texte (ex. priorité). Par défaut : texte secondaire. */
  textClass?: string;
}

/**
 * Groupe de puces à choix unique (radio).
 * L'option choisie reçoit la bordure orange et le halo de la maquette.
 */
export function ChoiceGroup<T extends string>({
  label,
  options,
  value,
  onChange,
  orientation = "horizontal",
  size = "sm",
  className,
}: {
  /** Libellé accessible du groupe. */
  label: string;
  options: Choice<T>[];
  value: T;
  onChange: (value: T) => void;
  orientation?: "horizontal" | "vertical";
  /** sm = 24 px (priorité, mode), md = 28 px (type). */
  size?: "sm" | "md";
  className?: string;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn(
        "flex",
        orientation === "vertical" ? "flex-col items-start gap-2.25" : "flex-wrap items-center gap-1.75",
        className,
      )}
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(option.value)}
            className={cn(
              "inline-flex items-center justify-center gap-1.25 rounded-chip bg-surface px-2 text-sm leading-6 transition-shadow pointer-coarse:h-9",
              size === "sm" ? "h-6" : "h-7",
              option.textClass ?? "text-muted",
              selected
                ? "border-2 border-brand shadow-selected"
                : "border-[0.5px] border-chip-border hover:border-brand/50",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
            )}
          >
            {option.icon}
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
