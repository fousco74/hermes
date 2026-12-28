"use client";

import { useRouter } from "next/navigation";
import { ActionTile } from "@/components/ui/action-tile";
import { toast } from "@/stores/toast-store";
import { useProfileTabStore } from "@/stores/profile-tab-store";
import { QUICK_ACTIONS } from "../data";

/** Actions de l'agent, posées sur le panneau d'appel. */
export default function ActionsPanelLive({ canChat }: { canChat: boolean }) {
  const router = useRouter();
  const setView = useProfileTabStore((s) => s.setView);

  const run = (id: string, label: string) => {
    if (id === "complaint") setView("cases");
    else if (id === "chat" && canChat) router.push("/chat");
    else toast.info(`${label} — action simulée`);
  };

  return (
    <section className="-mx-1.5 -mb-1.5 mt-4 rounded-panel bg-card p-3 pt-3.5">
      <h2 className="px-1 text-sm font-bold text-ink">Actions</h2>
      <div className="mt-3 grid grid-cols-3 gap-2.5">
        {QUICK_ACTIONS.map((a) => (
          <ActionTile key={a.id} label={a.label} icon={a.icon} onClick={() => run(a.id, a.label)} />
        ))}
      </div>
    </section>
  );
}
