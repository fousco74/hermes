"use client";

import Image from "next/image";
import { ChevronLeftIcon, OrderIcon, BillCheckIcon } from "@/components/icons";
import PageActions from "@/components/layout/page-actions";
import { Button } from "@/components/ui/button";
import CallBox from "@/features/appel/components/call-box";
import CallPanel from "@/features/appel/components/call-panel";
import { useActiveCall } from "@/features/appel/hooks/use-call";
import AdvisorPanel from "@/features/conseiller-ai/advisor-panel";
import { VUE_360_ADVISOR } from "@/features/conseiller-ai/data";
import { cn } from "@/lib/utils";
import { useProfileTabStore, type ProfileTab } from "@/stores/profile-tab-store";
import { ORANGE_BANK, ORANGE_ENERGIE, ORANGE_MONEY } from "../account-data";
import type { ActiveService, ClientCase, ClientProfile, ConsumptionSlice, Interaction, ResolvedComplaint } from "../types";
import { ConsumptionTrend } from "./account-charts";
import AccountTab from "./account-tab";
import ActionsPanelLive from "./actions-panel-live";
import ActiveServicesCard from "./active-services-card";
import ClientBanner from "./client-banner";
import ClientReclamationsPanel from "./client-reclamations-panel";
import ConsumptionCard from "./consumption-card";
import InfoClientCard from "./info-client-card";
import InteractionsCard from "./interactions-card";
import MobileInternetTab from "./mobile-internet-tab";
import MobileMoneyCard from "./mobile-money-card";
import NotesCardLive from "./notes-card-live";
import ResolvedComplaintsCard from "./resolved-complaints-card";

function BrandMark({ src, className }: { src: string; className?: string }) {
  return (
    <span className="relative block size-5 shrink-0 overflow-hidden">
      <Image src={src} alt="" width={60} height={60} className={cn("absolute max-w-none", className ?? "inset-0 size-full object-cover")} />
    </span>
  );
}

const TABS: { id: ProfileTab; label: string; icon: React.ReactNode }[] = [
  { id: "synthese", label: "Synthèse", icon: <OrderIcon className="size-4.5 text-brand" /> },
  { id: "mobile-internet", label: "Mobile & Internet", icon: <BillCheckIcon className="size-4.5 text-brand" /> },
  { id: "orange-money", label: "Orange Money", icon: <BrandMark src="/images/orange-money.png" /> },
  { id: "orange-bank", label: "Orange Bank", icon: <BrandMark src="/images/orange-bank.png" className="-left-[32.5%] -top-[32.5%] size-[165%]" /> },
  {
    id: "orange-energie",
    label: "Orange Énergie",
    // Le fichier contient aussi le nom de la marque : seul le symbole est cadré, comme dans la maquette.
    icon: <BrandMark src="/images/orange-energie.png" className="-left-[13.28%] -top-[18.71%] h-[135.89%] w-[289.27%]" />,
  },
];

const NOTES_ID = "client-notes";

export default function ProfileWorkspace({
  clientId,
  client,
  services,
  interactions,
  consumption,
  resolved,
  cases,
  mobileMoneyBalance,
  canTakeCalls,
  canChat,
}: {
  clientId: string;
  client: ClientProfile;
  services: ActiveService[];
  interactions: Interaction[];
  consumption: ConsumptionSlice[];
  resolved: ResolvedComplaint[];
  cases: ClientCase[];
  mobileMoneyBalance: number;
  canTakeCalls: boolean;
  canChat: boolean;
}) {
  const { view, tab, setView } = useProfileTabStore();
  const { data: activeCall } = useActiveCall();
  const call = activeCall?.clientId === clientId ? activeCall : null;
  const isDetail = !TABS.some((t) => t.id === view);

  const showNotes = () => {
    setView("synthese");
    requestAnimationFrame(() => document.getElementById(NOTES_ID)?.scrollIntoView({ block: "center", behavior: "smooth" }));
  };

  return (
    <div className="space-y-5">
      <PageActions
        canTakeCalls={canTakeCalls}
        // La Synthèse affiche le panneau d'appel à la place du conseiller.
        onAdvisor={() => view === "synthese" && setView("mobile-internet")}
      />
      <ClientBanner
        client={client}
        vueHref={`/vue-360/${clientId}`}
        onHistory={() => setView("interactions")}
        onNotes={showNotes}
        call={call ? <CallBox call={call} /> : null}
      />

      <div className="grid grid-cols-1 items-start gap-3.25 xl:grid-cols-[minmax(0,1021fr)_minmax(0,328fr)]">
        <div className="min-w-0 rounded-panel bg-surface shadow-card">
          <div role="tablist" aria-label="Dossier client" className="flex h-14.25 items-end overflow-x-auto pl-3 [scrollbar-width:none]">
            {TABS.map((t) => {
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  id={`onglet-${t.id}`}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-controls="dossier-client"
                  onClick={() => setView(t.id)}
                  className={cn(
                    "flex h-11.5 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-t-panel px-5 text-sm transition-colors 2xl:px-7",
                    active ? "bg-card text-ink shadow-card [clip-path:inset(-2px_-2px_0_-2px)]" : "text-muted hover:text-brand",
                  )}
                >
                  {t.icon}
                  {t.label}
                </button>
              );
            })}
          </div>

          <div
            id="dossier-client"
            role="tabpanel"
            aria-labelledby={`onglet-${tab}`}
            className="min-h-122.5 rounded-b-panel bg-card p-3 sm:p-4"
          >
            {isDetail ? (
              <Button variant="secondary" size="sm" className="mb-3" onClick={() => setView(tab)}>
                <ChevronLeftIcon className="size-4" />
                Retour
              </Button>
            ) : null}

            {view === "synthese" ? (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
                <div className="min-w-0 space-y-3">
                  <InfoClientCard client={client} />
                  <ConsumptionCard slices={consumption} onMore={() => setView("consommation")} />
                </div>
                <div className="min-w-0 space-y-3">
                  <ActiveServicesCard services={services} onMore={() => setView("services")} />
                  <InteractionsCard interactions={interactions.slice(0, 5)} onMore={() => setView("interactions")} />
                </div>
                <div className="grid min-w-0 content-start gap-3 md:max-lg:col-span-2 md:max-lg:grid-cols-2">
                  <MobileMoneyCard balance={mobileMoneyBalance} onMore={() => setView("orange-money")} />
                  <ResolvedComplaintsCard complaints={resolved} onMore={() => setView("cases")} />
                </div>
              </div>
            ) : null}
            {view === "mobile-internet" ? (
              <MobileInternetTab services={services} consumption={consumption} cases={cases} interactions={interactions} />
            ) : null}
            {view === "orange-money" ? <AccountTab sheet={ORANGE_MONEY} balance={mobileMoneyBalance} /> : null}
            {view === "orange-bank" ? <AccountTab sheet={ORANGE_BANK} /> : null}
            {view === "orange-energie" ? <AccountTab sheet={ORANGE_ENERGIE} /> : null}
            {view === "services" ? <ActiveServicesCard services={services} /> : null}
            {view === "consommation" ? (
              <div className="grid grid-cols-1 items-start gap-3 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
                <ConsumptionCard slices={consumption} />
                <ConsumptionTrend />
              </div>
            ) : null}
            {view === "interactions" ? <InteractionsCard interactions={interactions} title="Historique des interactions" /> : null}
            {view === "cases" ? <ClientReclamationsPanel clientId={clientId} /> : null}
          </div>
        </div>

        {view === "synthese" ? (
          <aside className="grid min-w-0 grid-cols-1 items-start gap-3.25 md:max-xl:grid-cols-2">
            {canTakeCalls ? (
              <CallPanel call={call}>
                <ActionsPanelLive canChat={canChat} />
              </CallPanel>
            ) : null}
            <div id={NOTES_ID}>
              <NotesCardLive clientId={clientId} />
            </div>
          </aside>
        ) : (
          <AdvisorPanel script={VUE_360_ADVISOR} tallSuggestions className="min-h-137" />
        )}
      </div>
    </div>
  );
}
