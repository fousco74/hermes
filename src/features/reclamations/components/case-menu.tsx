"use client";

import { useRouter } from "next/navigation";
import { DotsIcon } from "@/components/icons";
import { Dropdown, DropdownItem } from "@/components/ui/dropdown";
import { STATUS_LABELS, STATUS_ORDER } from "@/lib/reclamations";
import type { ReclamationDTO } from "@/types/api";
import { useMoveCase } from "../hooks/use-cases";

/** Menu « … » d'un case : vue 360° du client et changement de statut. */
export default function CaseMenu({ item }: { item: ReclamationDTO }) {
  const router = useRouter();
  const move = useMoveCase();
  return (
    // `z-10` : au-dessus de la zone cliquable qui couvre toute la ligne.
    <div className="relative z-10">
      <Dropdown
        triggerLabel={`Plus d'actions pour ${item.reference}`}
        triggerClassName="grid size-6 place-items-center rounded-chip text-ink pointer-coarse:size-9 hover:bg-surface"
        trigger={<DotsIcon className="size-5" />}
      >
        {(close) => (
          <>
            <DropdownItem onSelect={() => router.push(`/vue-360/${item.clientId}`)}>Voir la vue 360°</DropdownItem>
            <p className="border-t border-line px-3 pb-1 pt-2 text-mini text-muted-soft">Passer au statut</p>
            {STATUS_ORDER.map((status) => (
              <DropdownItem
                key={status}
                selected={status === item.status}
                onSelect={() => {
                  close();
                  if (status !== item.status) move.mutate({ id: item.id, status });
                }}
              >
                {STATUS_LABELS[status]}
              </DropdownItem>
            ))}
          </>
        )}
      </Dropdown>
    </div>
  );
}
