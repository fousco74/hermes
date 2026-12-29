import Link from "next/link";
import { requireAccess } from "@/lib/auth";
import ClientSearch from "@/components/shared/client-search";
import ClientDirectory from "@/features/vue-360/components/client-directory";

export default async function Vue360LandingPage() {
  await requireAccess("/vue-360");
  return (
    <div className="space-y-3.5">
      <section className="rounded-panel bg-card p-5 sm:p-8 text-center shadow-card">
        <h1 className="text-lg font-bold text-ink">Vue 360° Client</h1>
        <p className="mt-2 text-sm text-muted-soft">
          Recherche un client pour ouvrir sa fiche, ou prends un appel depuis la{" "}
          <Link href="/" className="text-brand underline underline-offset-2">
            file d&apos;attente
          </Link>
          .
        </p>

        <div className="mx-auto mt-6 max-w-md text-left">
          <ClientSearch placeholder="Nom, téléphone, email, code client…" />
        </div>
      </section>
      <ClientDirectory />
    </div>
  );
}
