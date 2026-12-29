"use client";

import { useState, type KeyboardEvent, type ReactNode } from "react";
import { CrossIcon, GripIcon } from "@/components/icons";
import { cn } from "@/lib/utils";

function moveItem<T>(items: T[], from: number, to: number): T[] {
  const next = [...items];
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
}

/**
 * Liste réordonnable de lignes éditables (documents, intervenants) : 46 px, fond bleu-gris.
 * Glisser-déposer à la souris, ou flèches haut/bas sur la poignée au clavier.
 */
export function SortableList<T>({
  items,
  getKey,
  getLabel,
  onReorder,
  onRemove,
  renderLabel,
  trailing,
  rowClassName,
  className,
}: {
  items: T[];
  getKey: (item: T) => string;
  /** Libellé texte (accessibilité, annonces). */
  getLabel: (item: T) => string;
  onReorder: (items: T[]) => void;
  onRemove: (item: T) => void;
  /** Contenu affiché dans la ligne (par défaut : le libellé). */
  renderLabel?: (item: T) => ReactNode;
  /** Élément accolé à droite de la ligne (ex. choix du rôle). */
  trailing?: (item: T) => ReactNode;
  rowClassName?: string;
  className?: string;
}) {
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);

  const reset = () => {
    setDragIndex(null);
    setOverIndex(null);
  };

  const onHandleKey = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const target = e.key === "ArrowUp" ? index - 1 : e.key === "ArrowDown" ? index + 1 : null;
    if (target === null || target < 0 || target >= items.length) return;
    e.preventDefault();
    onReorder(moveItem(items, index, target));
  };

  return (
    <ul className={cn("space-y-2", className)}>
      {items.map((item, index) => {
        const label = getLabel(item);
        return (
          <li
            key={getKey(item)}
            className={cn("flex items-center gap-1.5", trailing && "flex-wrap sm:flex-nowrap")}
            onDragOver={(e) => {
              if (dragIndex === null) return;
              e.preventDefault();
              setOverIndex(index);
            }}
            onDrop={(e) => {
              e.preventDefault();
              if (dragIndex !== null && dragIndex !== index) onReorder(moveItem(items, dragIndex, index));
              reset();
            }}
          >
            <div
              draggable
              onDragStart={(e) => {
                setDragIndex(index);
                e.dataTransfer.effectAllowed = "move";
                e.dataTransfer.setData("text/plain", label);
              }}
              onDragEnd={reset}
              className={cn(
                "flex h-11.5 min-w-0 items-center gap-2 rounded-row bg-field-alt pl-2.5 pr-4 transition-shadow",
                dragIndex === index && "opacity-50",
                overIndex === index && dragIndex !== index && "ring-2 ring-brand/50",
                rowClassName,
              )}
            >
              <button
                type="button"
                aria-label={`Déplacer ${label} (flèches haut et bas)`}
                onKeyDown={(e) => onHandleKey(e, index)}
                className="grid size-7 shrink-0 cursor-grab place-items-center rounded-chip text-subtle focus-visible:outline-2 focus-visible:outline-brand active:cursor-grabbing"
              >
                <GripIcon className="size-4" />
              </button>
              <span className="min-w-0 flex-1 truncate pl-3.5 text-md text-muted">
                {renderLabel ? renderLabel(item) : label}
              </span>
              <button
                type="button"
                aria-label={`Retirer ${label}`}
                onClick={() => onRemove(item)}
                className="grid size-7 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-card focus-visible:outline-2 focus-visible:outline-brand"
              >
                <CrossIcon className="size-5" />
              </button>
            </div>
            {trailing ? trailing(item) : null}
          </li>
        );
      })}
    </ul>
  );
}
