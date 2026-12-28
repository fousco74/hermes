import { MoreButton } from "@/components/ui/text-link";
import { formatFcfa } from "@/lib/format";
import { ArrowRightIcon } from "@/components/icons";

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-xs text-muted-soft">{label}</span>
      <span className="text-right text-xs text-ink">{value}</span>
    </div>
  );
}

export default function MobileMoneyCard({ balance, onMore }: { balance: number; onMore?: () => void }) {
  return (
    <section className="rounded-panel bg-card p-5 shadow-card">
      <div className="flex items-center justify-between">
        <h2 className="text-caption font-bold text-ink">Transactions Mobile Money</h2>
        {onMore ? <MoreButton onClick={onMore}>Voir détails</MoreButton> : null}
      </div>

      <div className="mt-4 rounded-field bg-mint p-4">
        <p className="text-xl font-bold text-ink">{formatFcfa(balance)}</p>
        <p className="mt-1 text-micro text-muted-soft">Solde disponible</p>
      </div>

      <dl className="mt-5 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs text-muted-soft">Statut</span>
          <span className="rounded-chip bg-success-soft px-2 py-0.5 text-xs text-success-strong">
            Actif
          </span>
        </div>
        <Row label="Dernière transaction" value="Recharge - 10 000 FCFA" />
        <Row label="Date" value="08.05.2026 à 10:45" />
      </dl>

      {onMore ? <button
        type="button"
        onClick={onMore}
        className="mt-5 flex w-full items-center justify-between text-xs text-ink hover:text-brand"
      >
        Voir toutes les transactions
        <ArrowRightIcon className="h-4 w-4" />
      </button> : null}
    </section>
  );
}
