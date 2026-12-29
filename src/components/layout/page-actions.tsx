"use client";

import { BulbIcon, FolderAddIcon, OrderIcon } from "@/components/icons";
import { Button, ButtonLink } from "@/components/ui/button";
import NextClientButton from "@/features/appel/components/next-client-button";
import { ADVISOR_INPUT_ID } from "@/features/conseiller-ai/advisor-panel";
import { toast } from "@/stores/toast-store";

/** Barre d'actions des pages : conseiller AI, création de case, commande et client suivant. */
export default function PageActions({
  orderLabel = "Nouvelle commande",
  canTakeCalls = false,
  onAdvisor,
}: {
  orderLabel?: string;
  /** Affiche « Client suivant » (rôles ayant accès à la file d'attente). */
  canTakeCalls?: boolean;
  /** Appelé avant de placer le curseur dans le conseiller, pour le rendre visible si besoin. */
  onAdvisor?: () => void;
}) {
  const focusAdvisor = () => {
    onAdvisor?.();
    requestAnimationFrame(() => {
      const input = document.getElementById(ADVISOR_INPUT_ID);
      input?.scrollIntoView({ block: "nearest" });
      input?.focus();
    });
  };

  return (
    <div className="flex flex-wrap justify-end gap-2 sm:gap-3 md:pr-4.5">
      <Button variant="outline" size="xl" aria-label="Demander au conseiller AI" onClick={focusAdvisor} className="w-12.5">
        <BulbIcon className="size-5" />
      </Button>
      <ButtonLink href="/cases/nouveau" variant="outline" size="xl" className="grow sm:min-w-37.5 sm:grow-0">
        <FolderAddIcon className="size-5" />
        Créer un case
      </ButtonLink>
      <Button
        variant="outline"
        size="xl"
        className="grow sm:min-w-43.75 sm:grow-0"
        onClick={() => toast.info("L'écran de commande n'est pas encore disponible")}
      >
        <OrderIcon className="size-4.5" />
        {orderLabel}
      </Button>
      {canTakeCalls ? <NextClientButton className="grow sm:min-w-37.5 sm:grow-0" /> : null}
    </div>
  );
}
