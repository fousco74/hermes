import Image from "next/image";
import { cn } from "@/lib/utils";

/** Logo Orange et nom de l'application, empilés (barre latérale) ou en ligne (connexion). */
export default function Logo({ inline = false }: { inline?: boolean }) {
  return (
    <span className={cn("flex items-center", inline ? "gap-2" : "flex-col gap-1.5")}>
      {/* Le fichier Figma a des marges : l'image déborde du cadre, comme dans la maquette. */}
      <span className="relative block size-7 shrink-0 overflow-hidden">
        <Image
          src="/images/orange-logo.png"
          alt="Orange"
          width={284}
          height={178}
          className="absolute -left-[27.78%] top-0 h-full w-[157.78%] max-w-none"
        />
      </span>
      <span className={cn("font-brand font-bold uppercase leading-none text-brand", inline ? "text-2xl" : "text-base")}>
        Hermès
      </span>
    </span>
  );
}
