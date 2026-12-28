"use client";

import { UserNextIcon } from "@/components/icons";
import { Button, type ButtonSize } from "@/components/ui/button";
import { useCallActions } from "../hooks/use-call";

/** « Client suivant » : clôt l'appel en cours, prend le premier de la file et ouvre sa Vue 360°. */
export default function NextClientButton({
  size = "xl",
  icon = true,
  className = "min-w-37.5",
}: {
  size?: ButtonSize;
  icon?: boolean;
  className?: string;
}) {
  const { next, pending } = useCallActions();
  return (
    <Button variant="primary" size={size} className={className} disabled={pending} onClick={() => next.mutate()}>
      {icon ? <UserNextIcon className="size-5" /> : null}
      Client suivant
    </Button>
  );
}
