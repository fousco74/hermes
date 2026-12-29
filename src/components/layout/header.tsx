"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { BellIcon, MessageLineIcon } from "@/components/icons";
import { Avatar } from "@/components/ui/avatar";
import { Dropdown, DropdownItem } from "@/components/ui/dropdown";
import { StatusDot } from "@/components/ui/person-chip";
import { canAccess, ROLE_LABELS, type Role } from "@/lib/roles";
import { cn } from "@/lib/utils";
import { toast } from "@/stores/toast-store";
import { NOTIFICATIONS, UNREAD_MESSAGES } from "./data";
import HeaderSearch from "./header-search";
import Logo from "./logo";
import MobileNav from "./mobile-nav";
import Today from "./today";

const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

/** En-tête en deux blocs : date et recherche client, puis alertes, messagerie et compte. */
export default function Header({ role, userName }: { role: Role; userName: string }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const unread = NOTIFICATIONS.filter((n) => n.unread).length;

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    // Les données clients en cache ne doivent pas survivre à la session.
    queryClient.clear();
    toast.info("Déconnecté");
    router.push("/login");
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-30 flex flex-col gap-2 bg-page pt-2 md:grid md:grid-cols-[minmax(0,1fr)_auto] md:gap-3.75 md:pt-3.25 lg:grid-cols-[minmax(0,1036fr)_minmax(290px,312fr)]">
      <div className="flex items-center justify-between gap-6 rounded-panel md:min-h-22.25 md:bg-surface md:px-4.25 xl:pl-5 2xl:pl-9.5">
        <Today />
        <div className="w-full xl:max-w-157">
          <HeaderSearch />
        </div>
      </div>

      <div className="order-first flex min-h-15 items-center gap-2 rounded-panel bg-surface px-2 md:order-none md:min-h-22.25 md:gap-3.25 md:px-5 2xl:pl-7">
        <MobileNav role={role} />
        <Link href="/" aria-label="Hermès, accueil" className="mr-auto md:hidden">
          <Logo inline />
        </Link>
        <Dropdown
          triggerLabel={`Notifications (${unread} non lues)`}
          triggerClassName={cn("relative grid size-8.75 place-items-center rounded-full text-ink pointer-coarse:size-11 transition-colors hover:bg-card", FOCUS)}
          trigger={
            <>
              <BellIcon className="size-5.25" />
              {unread > 0 ? <StatusDot status="alert" className="absolute right-1.5 top-1.5" /> : null}
            </>
          }
          panelClassName="w-80 p-2"
        >
          {() => (
            <>
              <p className="px-2 pb-2 pt-1 text-sm font-bold text-ink">Notifications</p>
              <ul className="space-y-1">
                {NOTIFICATIONS.map((n) => (
                  <li key={n.id} className={cn("rounded-field px-3 py-2", n.unread && "bg-brand-soft")}>
                    <p className="text-sm font-bold text-ink">{n.title}</p>
                    <p className="mt-0.5 text-xs text-muted">{n.detail}</p>
                    <p className="mt-1 text-xs text-muted-soft">{n.time}</p>
                  </li>
                ))}
              </ul>
            </>
          )}
        </Dropdown>

        {canAccess(role, "/chat") ? (
          <Link
            href="/chat"
            aria-label={`Messagerie (${UNREAD_MESSAGES} messages non lus)`}
            className={cn("grid size-8.75 shrink-0 place-items-center rounded-full bg-black max-[22rem]:hidden pointer-coarse:size-11 text-white transition-opacity hover:opacity-80", FOCUS)}
          >
            <MessageLineIcon className="size-3.75" />
          </Link>
        ) : null}

        <Dropdown
          triggerLabel={`Compte de ${userName}`}
          triggerClassName={cn("flex min-w-0 items-center gap-2 rounded-field text-left text-sm text-ink", FOCUS)}
          trigger={
            <>
              <Avatar name={userName} />
              <span className="hidden min-w-0 leading-tight lg:block">
                <span className="block truncate font-bold">{userName}</span>
                <span className="block truncate">{ROLE_LABELS[role]}</span>
              </span>
            </>
          }
        >
          {(close) => (
            <DropdownItem
              tone="danger"
              onSelect={() => {
                close();
                void logout();
              }}
            >
              Se déconnecter
            </DropdownItem>
          )}
        </Dropdown>
      </div>
    </header>
  );
}
