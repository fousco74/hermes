import { ToolboxIcon } from "@/components/icons";
import { MoreButton } from "@/components/ui/text-link";
import type { ActiveService } from "../types";

function ServiceRow({ service }: { service: ActiveService }) {
  return (
    <article className="flex items-center gap-3 rounded-field bg-card p-3 shadow-row">
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-danger-soft">
        <ToolboxIcon className="h-5 w-5 text-muted" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-bold text-ink">{service.name}</p>
        <p className="text-micro text-muted-soft">{service.since}</p>
      </div>
      <span className="shrink-0 text-right text-micro text-muted-soft">{service.detail}</span>
    </article>
  );
}

export default function ActiveServicesCard({
  services,
  onMore,
}: {
  services: ActiveService[];
  onMore?: () => void;
}) {
  return (
    <section className="rounded-panel bg-card p-5 shadow-card">
      <div className="flex items-center justify-between">
        <h2 className="text-caption font-bold text-ink">
          Services actifs ({services.length})
        </h2>
        {onMore ? <MoreButton onClick={onMore}>Voir tout</MoreButton> : null}
      </div>

      <div className="mt-4 flex flex-col gap-3">
        {services.map((service) => (
          <ServiceRow key={service.id} service={service} />
        ))}
      </div>
    </section>
  );
}
