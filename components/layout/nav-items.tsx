/**
 * Éléments de navigation partagés par le menu latéral (ordinateur / tablette)
 * et la barre du bas (mobile). Une seule liste = une seule source de vérité.
 */
import type { ReactNode } from "react";
import { DashboardIcon, LayersIcon, RulesIcon, TradesIcon, WalletIcon } from "@/components/ui/icons";

export type NavItem = {
  href: string;
  label: string;
  icon: ReactNode;
  /** Préfixes d'URL qui ne doivent PAS activer cet élément. */
  excludes?: string[];
};

export const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: <DashboardIcon /> },
  // /trades/new appartient au bouton "Nouveau trade", pas à l'élément Trades.
  { href: "/trades", label: "Trades", icon: <TradesIcon />, excludes: ["/trades/new"] },
  { href: "/accounts", label: "Comptes", icon: <WalletIcon /> },
  { href: "/settings/strategies", label: "Stratégies", icon: <LayersIcon /> },
  { href: "/rules", label: "Mes règles", icon: <RulesIcon /> },
];

export const RULES_HREF = "/rules";

export const NEW_TRADE_HREF = "/trades/new";

export function isActive(pathname: string, item: NavItem): boolean {
  if (item.excludes?.some((p) => pathname.startsWith(p))) return false;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}
