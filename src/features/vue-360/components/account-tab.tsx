import { StatusBadge } from "@/components/ui/badge";
import { formatFcfa } from "@/lib/format";
import type { AccountSheet } from "../account-data";
import { BalanceTrend } from "./account-charts";

/** Onglet d'un compte Orange (Money, Bank, Énergie) : solde, informations et mouvements. */
export default function AccountTab({ sheet, balance }: { sheet: AccountSheet; balance?: number }) {
  return (
    <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <section className="rounded-panel bg-surface p-5">
        <div className="rounded-field bg-mint p-4">
          <p className="text-title font-bold text-ink">{formatFcfa(balance ?? sheet.balance ?? 0)}</p>
          <p className="mt-1 text-xs text-muted">{sheet.balanceLabel}</p>
        </div>
        <dl className="mt-5 space-y-4 text-xs">
          <div className="flex items-center justify-between">
            <dt className="text-muted">Statut</dt>
            <dd>
              <StatusBadge tone="success">Actif</StatusBadge>
            </dd>
          </div>
          {sheet.fields.map((f) => (
            <div key={f.label} className="flex justify-between gap-4">
              <dt className="text-muted">{f.label}</dt>
              <dd className="text-right text-ink">{f.value}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className="rounded-panel bg-surface p-5">
        <h2 className="text-sm font-bold text-ink">{sheet.historyTitle}</h2>
        <ul className="mt-4 space-y-2">
          {sheet.history.map((line) => (
            <li key={line.id} className="flex items-center justify-between gap-4 rounded-field bg-card px-4 py-2.5 shadow-card">
              <span className="min-w-0">
                <span className="block truncate text-xs font-bold text-ink">{line.label}</span>
                <span className="text-micro text-muted-soft">{line.detail}</span>
              </span>
              <span className="whitespace-nowrap text-xs font-bold tabular-nums text-ink">{formatFcfa(line.amount)}</span>
            </li>
          ))}
        </ul>
      </section>
      <div className="lg:col-span-2">
        <BalanceTrend sheet={sheet} />
      </div>
    </div>
  );
}
