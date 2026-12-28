"use client";

import { useId, useRef, useState } from "react";
import { AddRoundedIcon, InfoIcon, UploadDocumentIcon } from "@/components/icons";
import { cn } from "@/lib/utils";
import { buttonClasses } from "./button";

/** Zone de dépôt de fichiers (bordure pointillée, 162 px) avec bouton d'import et consigne. */
export function Dropzone({
  onFiles,
  accept,
  buttonLabel = "Importer des documents",
  hint = "Glissez-déposez vos fichiers ou sélectionnez-les depuis votre appareil.",
  className,
}: {
  onFiles: (files: File[]) => void;
  accept?: string;
  buttonLabel?: string;
  hint?: string;
  className?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const hintId = useId();
  const [dragging, setDragging] = useState(false);

  return (
    <div className={className}>
      <div
        onDragOver={(e) => {
          if (!e.dataTransfer.types.includes("Files")) return;
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          if (!e.dataTransfer.files.length) return;
          e.preventDefault();
          setDragging(false);
          onFiles(Array.from(e.dataTransfer.files));
        }}
        className={cn(
          "flex h-40.5 flex-col items-center justify-center gap-3.25 rounded-panel border border-dashed border-muted-soft transition-colors",
          dragging && "border-brand bg-brand-soft",
        )}
      >
        <UploadDocumentIcon className="h-12.75 w-11.5 text-subtle" />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          aria-describedby={hintId}
          className={buttonClasses({ variant: "primary" })}
        >
          <AddRoundedIcon className="size-4.5" />
          {buttonLabel}
        </button>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={accept}
          hidden
          onChange={(e) => {
            if (e.target.files?.length) onFiles(Array.from(e.target.files));
            e.target.value = "";
          }}
        />
      </div>
      <p id={hintId} className="mt-3 flex items-center gap-1 pl-4.75 text-sm text-muted">
        <InfoIcon className="size-5 shrink-0 text-brand" />
        {hint}
      </p>
    </div>
  );
}
