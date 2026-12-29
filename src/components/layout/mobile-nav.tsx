"use client";

import { useRef } from "react";
import { usePathname } from "next/navigation";
import { CrossIcon, MenuIcon } from "@/components/icons";
import { canAccess, type Role } from "@/lib/roles";
import { cn } from "@/lib/utils";
import Link from "next/link";
import Logo from "./logo";
import { FOOTER_NAV, MAIN_NAV, isActivePath } from "./navigation";

/** Menu coulissant des téléphones ; la barre latérale prend le relais à partir de `md`. */
export default function MobileNav({ role }: { role: Role }) {
  const pathname = usePathname();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const close = () => dialogRef.current?.close();
  const items = [...MAIN_NAV, ...FOOTER_NAV].filter((item) => canAccess(role, item.href));

  return (
    <div className="md:hidden">
      <button
        type="button"
        aria-label="Ouvrir le menu"
        aria-haspopup="dialog"
        onClick={() => dialogRef.current?.showModal()}
        className="grid size-11 place-items-center rounded-field text-ink hover:bg-card focus-visible:outline-2 focus-visible:outline-brand"
      >
        <MenuIcon className="size-6" />
      </button>

      {/* `dialog` natif : focus retenu dans le menu, fermeture avec Échap. */}
      <dialog
        ref={dialogRef}
        aria-label="Menu"
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
        className="m-0 h-dvh max-h-none w-72 max-w-[85vw] bg-gradient-sidebar text-white backdrop:bg-black/50"
      >
        <div className="flex min-h-full flex-col px-4 pb-6 pt-4">
          <div className="flex items-center justify-between">
            <Logo inline />
            <button
              type="button"
              aria-label="Fermer le menu"
              onClick={close}
              className="grid size-11 place-items-center rounded-field hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-brand"
            >
              <CrossIcon className="size-6" />
            </button>
          </div>
          <nav aria-label="Navigation principale" className="mt-5">
            <ul className="space-y-1">
              {items.map(({ href, label, icon: Icon }) => {
                const active = isActivePath(pathname, href);
                return (
                  <li key={href} className={cn(href === FOOTER_NAV[0].href && "mt-4 border-t border-white/10 pt-4")}>
                    <Link
                      href={href}
                      onClick={close}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex h-12 items-center gap-3 rounded-field px-3 text-sm focus-visible:outline-2 focus-visible:outline-brand",
                        active ? "bg-brand/20 text-brand" : "hover:bg-white/10",
                      )}
                    >
                      <Icon aria-hidden="true" className="size-6 shrink-0" />
                      {label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      </dialog>
    </div>
  );
}
