"use client";

import { CalendarSearchIcon } from "@/components/icons";
import { useNow } from "@/hooks/use-now";

const DATE = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
const TIME = new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit" });

/** Date et heure courantes (« Mardi 20 mai 2026, 11:24 »). */
export default function Today() {
  const now = useNow();
  const date = now === null ? null : new Date(now * 1000);
  const label = date ? `${DATE.format(date)}, ${TIME.format(date)}` : "";

  return (
    <p className="hidden h-10.5 min-w-54.5 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-chip border border-line px-4.5 text-caption text-muted xl:flex">
      <CalendarSearchIcon className="size-5.5 shrink-0 text-brand" />
      <span className="first-letter:uppercase">{label}</span>
    </p>
  );
}
