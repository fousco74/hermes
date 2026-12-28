"use client";

import type { ComponentProps } from "react";
import { EndCallIcon, MicLineIcon, PauseIcon } from "@/components/icons";
import { cn } from "@/lib/utils";
import { useCallStore } from "@/stores/call-store";
import { useCallActions } from "../hooks/use-call";

const SIZES = {
  /** Barre horizontale de l'accueil. */
  bar: "h-9.25 w-14 rounded-field text-micro",
  /** Panneau vertical (Vue 360° et bulle flottante). */
  panel: "h-14 w-14 rounded-panel text-mini",
};

function Control({
  size,
  active,
  className,
  ...props
}: ComponentProps<"button"> & { size: keyof typeof SIZES; active?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={cn(
        "flex shrink-0 flex-col items-center justify-center gap-0.5 leading-none text-white transition-opacity hover:opacity-90 disabled:opacity-40",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
        SIZES[size],
        className,
      )}
      {...props}
    />
  );
}

export function MuteAndHold({ size, disabled }: { size: keyof typeof SIZES; disabled: boolean }) {
  const { muted, onHold, toggleMuted, toggleHold } = useCallStore();
  const idle = size === "bar" ? "bg-night-control" : "bg-night-tile";
  return (
    <>
      <Control size={size} active={muted} disabled={disabled} onClick={toggleMuted} className={muted ? "bg-brand" : idle}>
        <MicLineIcon className="size-4.25" />
        Muet
      </Control>
      <Control size={size} active={onHold} disabled={disabled} onClick={toggleHold} className={onHold ? "bg-brand" : idle}>
        <PauseIcon className="size-4.25" />
        Attente
      </Control>
    </>
  );
}

export function HangupButton({ size, disabled }: { size: keyof typeof SIZES; disabled: boolean }) {
  const { hangup, pending } = useCallActions();
  return (
    <Control
      size={size}
      aria-label="Raccrocher"
      disabled={disabled || pending}
      onClick={() => hangup.mutate()}
      className="bg-hangup"
    >
      <EndCallIcon className="size-6" />
    </Control>
  );
}

/** Témoin d'enregistrement de l'appel. */
export function RecordingDot({ className }: { className?: string }) {
  return (
    <span
      role="img"
      aria-label="Enregistrement en cours"
      className={cn("inline-block size-2.5 animate-pulse rounded-full bg-danger shadow-recording", className)}
    />
  );
}
