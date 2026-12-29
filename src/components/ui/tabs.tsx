"use client";

import { cn } from "@/lib/utils";

/** Onglets de filtre soulignés ; défilent horizontalement sur petit écran. */
export function FilterTabs<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: T; label: string; count?: number }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex gap-6 overflow-x-auto overflow-y-hidden border-b border-black/10 [scrollbar-width:none]">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={o.value === value}
          onClick={() => onChange(o.value)}
          className={cn(
            "shrink-0 whitespace-nowrap border-b-[3px] pb-2 text-sm transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand",
            o.value === value ? "border-brand text-brand" : "border-transparent text-muted hover:text-ink",
          )}
        >
          {o.label}
          {o.count === undefined ? null : <span className="ml-1.5 text-xs text-muted-soft">{o.count}</span>}
        </button>
      ))}
    </div>
  );
}

/** Choix unique compact (période, canal). */
export function Segmented<T extends string | number>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex max-w-full gap-1 overflow-x-auto rounded-field bg-surface p-1 [scrollbar-width:none]">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={o.value === value}
          onClick={() => onChange(o.value)}
          className={cn(
            "h-7.5 shrink-0 whitespace-nowrap rounded-chip px-3 text-xs transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand pointer-coarse:h-9",
            o.value === value ? "bg-card font-bold text-brand shadow-card" : "text-muted hover:text-ink",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
