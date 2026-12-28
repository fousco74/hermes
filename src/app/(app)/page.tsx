import { requireAccess } from "@/lib/auth";
import { canAccess } from "@/lib/roles";
import PageActions from "@/components/layout/page-actions";
import CallBar from "@/features/appel/components/call-bar";
import AdvisorPanel from "@/features/conseiller-ai/advisor-panel";
import { ACCUEIL_ADVISOR } from "@/features/conseiller-ai/data";
import CurrentClientBanner from "@/features/accueil/components/current-client-banner";
import KpiPanel from "@/features/accueil/components/kpi-panel";
import QueuePanelLive from "@/features/accueil/components/queue-panel-live";

export default async function AccueilPage() {
  const session = await requireAccess("/");
  const canTakeCalls = canAccess(session.role, "/fil-attente");

  return (
    <div className="space-y-5">
      <PageActions orderLabel="Prise de commande" canTakeCalls={canTakeCalls} />
      <CurrentClientBanner />

      <div className="grid grid-cols-1 gap-2.5 2xl:grid-cols-[minmax(0,582fr)_minmax(0,771fr)]">
        <QueuePanelLive canTake={canTakeCalls} />
        <div className="flex min-w-0 flex-col gap-3.75">
          {canTakeCalls ? <CallBar /> : null}
          <div className="grid flex-1 grid-cols-1 gap-3.75 xl:grid-cols-[minmax(0,498fr)_minmax(0,258fr)]">
            <AdvisorPanel script={ACCUEIL_ADVISOR} className="min-h-103.5 xl:max-h-160" />
            <KpiPanel />
          </div>
        </div>
      </div>
    </div>
  );
}
