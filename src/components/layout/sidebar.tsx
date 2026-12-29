"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { canAccess, type Role } from "@/lib/roles";
import { cn } from "@/lib/utils";
import Logo from "./logo";
import { FOOTER_NAV, MAIN_NAV, isActivePath, type NavItem } from "./navigation";

function NavLink({ item, active, iconOnly = false }: { item: NavItem; active: boolean; iconOnly?: boolean }) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      title={iconOnly ? item.label : undefined}
      className={cn(
        "flex flex-col items-center justify-center gap-1 rounded-field transition-colors",
        "focus-visible:outline-2 focus-visible:outline-brand",
        iconOnly ? "size-11" : "min-h-14.5 w-20 px-1 py-1.5 [@media(max-height:52rem)]:min-h-12 [@media(max-height:52rem)]:gap-0.5 [@media(max-height:52rem)]:py-1",
        active ? "bg-brand/20 text-brand" : "text-white hover:bg-white/10",
      )}
    >
      <Icon aria-hidden="true" className="size-6.25 shrink-0" />
      <span className={cn("whitespace-nowrap text-xs", iconOnly && "sr-only")}>{item.label}</span>
    </Link>
  );
}

/** Barre latérale sombre : navigation principale, puis Historique et Paramètres. */
export default function Sidebar({ role }: { role: Role }) {
  const pathname = usePathname();
  const allowed = (items: NavItem[]) => items.filter((item) => canAccess(role, item.href));

  return (
    <aside className="sticky top-0 z-40 hidden h-dvh w-sidebar shrink-0 flex-col items-center overflow-y-auto bg-gradient-sidebar md:flex pb-6 pt-9.25 [scrollbar-width:none]">
      <Link href="/" aria-label="Hermès, accueil">
        <Logo />
      </Link>

      <nav aria-label="Navigation principale" className="mt-8 [@media(max-height:52rem)]:mt-4">
        <ul className="space-y-1.5 [@media(max-height:52rem)]:space-y-0.5">
          {allowed(MAIN_NAV).map((item) => (
            <li key={item.href}>
              <NavLink item={item} active={isActivePath(pathname, item.href)} />
            </li>
          ))}
        </ul>
      </nav>

      <nav aria-label="Historique et paramètres" className="mt-auto w-full pt-4">
        <ul className="mx-5 flex flex-col items-center gap-1 border-t border-white/10 pt-4">
          {allowed(FOOTER_NAV).map((item) => (
            <li key={item.href}>
              <NavLink item={item} active={isActivePath(pathname, item.href)} iconOnly />
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}
