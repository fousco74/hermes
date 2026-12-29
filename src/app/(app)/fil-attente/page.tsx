import { requireAccess } from "@/lib/auth";
import CallWidget from "@/features/appel/components/call-widget";
import HourlyLoad from "@/features/fil-attente/hourly-load";
import QueueStats from "@/features/fil-attente/queue-stats";
import QueueSidePanel from "@/features/fil-attente/queue-side-panel";
import QueueTableLive from "@/features/accueil/components/queue-table-live";

export default async function FilAttentePage() {
  await requireAccess("/fil-attente");
  return (
    <div className="space-y-5">
      <QueueStats />
      <div className="grid grid-cols-1 items-start gap-3.5 xl:grid-cols-[minmax(0,1fr)_344px]">
        <div className="min-w-0 space-y-3.5">
          <QueueTableLive />
          <HourlyLoad />
        </div>
        <QueueSidePanel />
      </div>
      <CallWidget />
    </div>
  );
}
