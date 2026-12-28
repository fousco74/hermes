import { requireAccess } from "@/lib/auth";
import PageActions from "@/components/layout/page-actions";
import CallWidget from "@/features/appel/components/call-widget";
import CaseBoardLive from "@/features/reclamations/components/case-board-live";
import ReclamationsStats from "@/features/reclamations/components/reclamations-stats";

export default async function CasesPage() {
  await requireAccess("/cases");
  return (
    <div className="space-y-5">
      <PageActions />
      <ReclamationsStats />
      <CaseBoardLive />
      {/* Réduite d'emblée : dépliée, elle couvrirait le détail du case. */}
      <CallWidget defaultCollapsed />
    </div>
  );
}
