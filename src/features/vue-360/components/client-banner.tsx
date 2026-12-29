import type { ReactNode } from "react";
import { ClockUserIcon, MailIcon, NoticeIcon, PhoneOutlineIcon, PlaceIcon, UserFocusIcon } from "@/components/icons";
import { Button, ButtonLink } from "@/components/ui/button";
import type { ClientProfileDTO } from "@/types/api";

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3 text-sm sm:min-h-16 sm:flex-col sm:justify-center sm:border-l sm:border-line sm:pl-5">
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
      className="flex min-h-41.25 flex-wrap items-center gap-x-4 gap-y-4 rounded-panel bg-surface p-4 sm:gap-x-8 sm:pl-5 sm:pr-4.5 2xl:flex-nowrap 2xl:pl-9"
    >
      <span
        aria-hidden="true"
        className="grid size-16 shrink-0 place-items-center rounded-full bg-brand text-2xl text-white sm:size-22 sm:text-initials"
      >
        {client.initials}
      </span>
      <div className="min-w-0 flex-1 sm:flex-none">
        <h1 className="text-title font-bold text-ink-soft">{client.name}</h1>
        <ul className="mt-1.5 space-y-1.5 text-sm text-ink">
          <li className="flex items-center gap-2">
            <PhoneOutlineIcon aria-hidden="true" className="size-4.5 shrink-0 text-brand-light" />
            {client.phone}
          </li>
          <li className="flex items-center gap-2">
            <MailIcon aria-hidden="true" className="size-4.5 shrink-0 text-brand-light" />
            <span className="truncate">{client.email}</span>
          </li>
          <li className="flex items-center gap-2">
            <PlaceIcon aria-hidden="true" className="size-4.5 shrink-0 text-brand-light" />
            {client.address}
          </li>
        </ul>
      </div>
      <dl className="flex w-full flex-col gap-2 border-t border-line pt-3 sm:w-auto sm:shrink-0 sm:flex-row sm:gap-8 sm:self-center sm:border-t-0 sm:pt-2">
        <Meta label="ID Client" value={client.clientId} />
        <Meta label="Profil" value={client.profile} />
        <Meta label="Date de souscription" value={client.subscriptionDate} />
      </dl>
      <div className="ml-auto flex min-w-0 flex-1 basis-full flex-col items-end gap-4.5 self-start sm:basis-86.5">
        <div className="flex w-full gap-2.75 sm:w-auto">
          <Button variant="outline" size="xl" aria-label="Historique du client" title="Historique du client" onClick={onHistory} className="w-12.5">
            <ClockUserIcon className="size-6" />
          </Button>
          <Button variant="outline" size="xl" aria-label="Notes du client" title="Notes du client" onClick={onNotes} className="w-12.5">
            <NoticeIcon className="size-5.75" />
          </Button>
          <ButtonLink href={vueHref} variant="primary" size="xl" className="grow sm:w-30 sm:grow-0">
            <UserFocusIcon className="size-6" />
            Vue 360°
          </ButtonLink>
        </div>
        {call}
      </div>
    </section>
  );
}
