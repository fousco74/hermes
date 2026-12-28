import { ClockUserIcon, ComplaintIcon } from "@/components/icons";
import { MoreButton } from "@/components/ui/text-link";
import type { ResolvedComplaint } from "../types";

function ComplaintRow({ complaint }: { complaint: ResolvedComplaint }) {
  return (
    <article className="flex items-start gap-3 rounded-field bg-card p-3 shadow-row">
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-danger-soft">
        <ComplaintIcon className="h-[18px] w-[18px] text-danger" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-mini font-bold text-ink">{complaint.reference}</p>
        <p className="truncate text-mini text-ink">{complaint.subject}</p>
        <p className="mt-1 text-micro text-muted-soft">{complaint.createdAt}</p>
      </div>
      <div className="flex shrink-0 flex-col items-end">
        <ClockUserIcon className="h-[18px] w-[18px] text-success" />
        <p className="mt-1 text-mini text-success">{complaint.sla}</p>
      </div>
    </article>
  );
}

export default function ResolvedComplaintsCard({
  complaints,
  onMore,
}: {
  complaints: ResolvedComplaint[];
  onMore?: () => void;
}) {
  return (
    <section className="rounded-panel bg-card p-5 shadow-card">
      <div className="flex items-center justify-between">
        <h2 className="text-caption font-bold text-ink">
          Réclamations résolues ({complaints.length})
        </h2>
        {onMore ? <MoreButton onClick={onMore}>Voir tout</MoreButton> : null}
      </div>

      <div className="mt-4 flex flex-col gap-3">
        {complaints.length === 0 ? (
          <p className="py-4 text-center text-xs text-muted-soft">Aucune réclamation résolue.</p>
        ) : null}
        {complaints.map((complaint) => (
          <ComplaintRow key={complaint.id} complaint={complaint} />
        ))}
      </div>
    </section>
  );
}
