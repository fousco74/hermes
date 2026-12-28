import type { ComplaintDetail } from "../types";

export default function ComplaintDetailCard({ complaint }: { complaint: ComplaintDetail }) {
  return (
    <section className="rounded-panel bg-card p-5 shadow-card">
      <div className="flex items-start justify-between gap-2">
        <h2 className="text-sm font-bold text-ink">{complaint.reference}</h2>
        <span className="shrink-0 rounded-chip bg-info-soft px-3 py-1 text-xs text-info shadow-card">
          {complaint.status}
        </span>
      </div>

      <p className="mt-2 text-xs text-ink">{complaint.subject}</p>
      <p className="mt-2 text-micro text-muted-soft">{complaint.createdAt}</p>
      <ul className="ml-4 list-disc text-micro text-muted-soft">
        <li>{complaint.channel}</li>
      </ul>

      <div className="mt-4">
        <div className="flex items-center justify-between text-xs text-muted-soft">
          <span>SLA</span>
          <span>{complaint.slaPercent}%</span>
        </div>
        <div className="mt-2 h-[7px] w-full overflow-hidden rounded-chip bg-track">
          <div
            className="h-full rounded-chip bg-gauge-sla"
            style={{ width: `${complaint.slaPercent}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-danger">{complaint.slaRemaining}</p>
      </div>

      <div className="mt-4 rounded-panel p-4 shadow-card">
        <div className="flex items-start gap-3">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-brand text-xl text-white">
            {complaint.client.initials}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-caption font-bold text-ink-soft">{complaint.client.name}</p>
            <p className="text-micro text-ink">{complaint.client.phone}</p>
            <p className="truncate text-micro text-ink">{complaint.client.email}</p>
            <p className="text-micro text-ink">{complaint.client.address}</p>
          </div>
          <button
            type="button"
            className="shrink-0 text-micro text-brand underline underline-offset-2 hover:opacity-80"
          >
            Voir tout
          </button>
        </div>
      </div>

      <div className="mt-5">
        <h3 className="text-xs font-bold text-ink">Description</h3>
        <p className="mt-2 text-xs text-ink">{complaint.description.intro}</p>
        <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-ink">
          {complaint.description.points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      </div>

      <div className="mt-5 rounded-panel p-4 shadow-card">
        <div className="flex items-center justify-between">
          <h3 className="text-caption font-bold text-ink-soft">Equipe assignée</h3>
          <button
            type="button"
            className="text-micro text-brand underline underline-offset-2 hover:opacity-80"
          >
            Voir tout
          </button>
        </div>
        <div className="mt-3 flex items-center gap-3">
          <span className="grid h-[35px] w-[35px] shrink-0 place-items-center rounded-full bg-brand text-mini text-white">
            {complaint.assignee.initials}
          </span>
          <div>
            <p className="text-micro font-bold text-ink">{complaint.assignee.name}</p>
            <p className="text-micro text-ink">{complaint.assignee.role}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
