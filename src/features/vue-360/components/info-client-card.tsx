import { Button } from "@/components/ui/button";
import { toast } from "@/stores/toast-store";
import type { ClientProfile } from "../types";

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <dt className="shrink-0 text-xs text-muted-soft">{label}</dt>
      <dd className="text-right text-xs text-ink">{value}</dd>
    </div>
  );
}

export default function InfoClientCard({ client }: { client: ClientProfile }) {
  return (
    <section className="rounded-panel bg-card p-5 shadow-card">
      <div className="flex items-center justify-between">
        <h2 className="text-caption font-bold text-ink">Informations Client</h2>
        <Button variant="light" size="sm" onClick={() => toast.info("La modification de la fiche client n\'est pas encore disponible")}>
          Modifier
        </Button>
      </div>

      <dl className="mt-5 space-y-4">
        <Row label="Type" value={client.type} />
        <Row label="Situation" value={client.situation} />
        <Row label="Adresse" value={client.address} />
        <Row label="Email" value={client.email} />
        <Row label="ID client" value={client.clientId} />
        <Row label="Pièce d'identité" value={client.idDocument} />
      </dl>

    </section>
  );
}
