import Image from "next/image";
import { cn } from "@/lib/utils";

export function initialsOf(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

/** Photos de test des utilisateurs (à remplacer par l'annuaire). */
const TEST_PHOTOS: Record<string, string> = {
  "Dorine Gambela": "/images/avatar-dorine.png",
  "Kadi Koné": "/images/avatar-samira.png",
  "David Grasso": "/images/avatar-technicien.png",
};

/** Photo de l'utilisateur sur fond orange (45 px dans l'en-tête), ou ses initiales. */
export function Avatar({ name, className = "size-11.25" }: { name: string; className?: string }) {
  const photo = TEST_PHOTOS[name];
  if (photo) {
    return (
      <span className={cn("relative block shrink-0 overflow-hidden rounded-full bg-brand", className)}>
        <Image src={photo} alt="" fill sizes="90px" className="object-cover object-top" />
      </span>
    );
  }
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid shrink-0 place-items-center rounded-full border-2 border-brand bg-brand-soft text-sm font-bold text-brand",
        className,
      )}
    >
      {initialsOf(name)}
    </span>
  );
}
