import type { ComponentType, SVGProps } from "react";
import {
  ChatIcon,
  ComplaintIcon,
  ConnectIcon,
  HistoryIcon,
  HomeIcon,
  KpiIcon,
  LogsIcon,
  QueueIcon,
  ServicesIcon,
  SettingsIcon,
  UserFocusIcon,
} from "@/components/icons";

export interface NavItem {
  label: string;
  href: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
}

/** Navigation principale de la barre latérale. Filtrée par rôle avec `canAccess`. */
export const MAIN_NAV: NavItem[] = [
  { label: "Accueil", href: "/", icon: HomeIcon },
  { label: "File d'attente", href: "/fil-attente", icon: QueueIcon },
  { label: "Interactions", href: "/interactions", icon: ConnectIcon },
  { label: "Vue 360°", href: "/vue-360", icon: UserFocusIcon },
  { label: "Cases", href: "/cases", icon: ComplaintIcon },
  { label: "Services", href: "/services", icon: ServicesIcon },
  { label: "Statistiques", href: "/tableau-de-bord", icon: KpiIcon },
  { label: "Chat", href: "/chat", icon: ChatIcon },
  { label: "Logs", href: "/logs", icon: LogsIcon },
];

/** Bas de la barre latérale (icônes seules). */
export const FOOTER_NAV: NavItem[] = [
  { label: "Historique", href: "/historique", icon: HistoryIcon },
  { label: "Paramètres", href: "/parametres", icon: SettingsIcon },
];

export function isActivePath(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}
