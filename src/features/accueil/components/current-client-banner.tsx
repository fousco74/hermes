"use client";

import { useRouter } from "next/navigation";
import { useActiveCall } from "@/features/appel/hooks/use-call";
import ClientBanner from "@/features/vue-360/components/client-banner";
import { useProfileTabStore, type ProfileView } from "@/stores/profile-tab-store";

/** Bandeau du client en ligne ; vide tant qu'aucun client n'est pris en charge. */
export default function CurrentClientBanner() {
  const router = useRouter();
  const setView = useProfileTabStore((s) => s.setView);
  const { data: call, isLoading } = useActiveCall();

  if (!call) {
    return (
      <section className="flex min-h-41.25 flex-col items-center justify-center rounded-panel bg-surface px-6 text-center">
        <p className="text-title font-bold text-ink-soft">
          {isLoading ? "Chargement…" : "Aucun client en ligne"}
        </p>
        {isLoading ? null : (
          <p className="mt-1.5 text-sm text-muted">Les informations du client s&apos;affichent ici dès sa prise en charge.</p>
        )}
      </section>
    );
  }

  const href = `/vue-360/${call.clientId}`;
  const open = (view: ProfileView) => {
    setView(view);
    router.push(href);
  };
  return (
    <ClientBanner
      client={call.client}
      vueHref={href}
      onHistory={() => open("interactions")}
      onNotes={() => open("synthese")}
    />
  );
}
