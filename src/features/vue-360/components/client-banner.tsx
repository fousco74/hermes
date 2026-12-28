import type { ReactNode } from "react";
import { ClockUserIcon, MailIcon, NoticeIcon, PhoneOutlineIcon, PlaceIcon, UserFocusIcon } from "@/components/icons";
import { Button, ButtonLink } from "@/components/ui/button";
import type { ClientProfileDTO } from "@/types/api";

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex min-h-16 flex-col justify-center gap-3 border-l border-line pl-5 text-sm">
      <dt className="text-muted">{label}</dt>
      <dd className="text-ink">{value}</dd>
    </div>
  );
}

/** Bandeau d'identité du client, commun à l'accueil et à la Vue 360°. */
export default function ClientBanner({
  client,
  vueHref,
  onHistory,
  onNotes,
  call,
}: {
  client: ClientProfileDTO;
  /** Lien du bouton « Vue 360° ». */
  vueHref: string;
  onHistory: () => void;
  onNotes: () => void;
  /** Encadré de l'appel en cours (Vue 360°). */
  call?: ReactNode;
}) {
  return (
    <section
      aria-label="Client"
      className="flex min-h-41.25 flex-wrap items-center gap-x-8 gap-y-4 rounded-panel bg-surface py-4 pl-5 pr-4.5 2xl:flex-nowrap 2xl:pl-9"
    >
      <span
        aria-hidden="true"
        className="grid size-22 shrink-0 place-items-center rounded-full bg-brand text-initials text-white"
      >
        {client.initials}
      </span>
      <div className="min-w-0">
        <h1 className="text-title font-bold text-ink-soft">{client.name}</h1>
        <ul className="mt-1.5 space-y-1.5 text-sm text-ink">
          <li className="flex items-center gap-2">
            <PhoneOutlineIcon aria-hidden="true" className="size-4.5 shrink-0 text-brand-light" />
            {client.phone}
          </li>
          <li className="flex items-center gap-2">
            <MailIcon aria-hidden="true" className="size-4.5 shrink-0 text-brand-light" />
            {client.email}
          </li>
          <li className="flex items-center gap-2">
            <PlaceIcon aria-hidden="true" className="size-4.5 shrink-0 text-brand-light" />
            {client.address}
          </li>
        </ul>
      </div>
      <dl className="flex shrink-0 gap-8 self-center pt-2">
        <Meta label="ID Client" value={client.clientId} />
        <Meta label="Profil" value={client.profile} />
        <Meta label="Date de souscription" value={client.subscriptionDate} />
      </dl>
      <div className="ml-auto flex flex-1 basis-86.5 flex-col items-end gap-4.5 self-start">
        <div className="flex gap-2.75">
          <Button variant="outline" size="xl" aria-label="Historique du client" title="Historique du client" onClick={onHistory} className="w-12.5">
            <ClockUserIcon className="size-6" />
          </Button>
          <Button variant="outline" size="xl" aria-label="Notes du client" title="Notes du client" onClick={onNotes} className="w-12.5">
            <NoticeIcon className="size-5.75" />
          </Button>
          <ButtonLink href={vueHref} variant="primary" size="xl" className="w-30">
            <UserFocusIcon className="size-6" />
            Vue 360°
          </ButtonLink>
        </div>
        {call}
      </div>
    </section>
  );
}
