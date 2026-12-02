"use client";

/**
 * Barre de navigation du bas (mobile). C'est un Client Component car elle utilise
 * `usePathname()` pour savoir quelle page est active.
 */
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { DashboardIcon, PlusIcon, TradesIcon, WalletIcon } from "@/components/ui/icons";

type NavItem = {
  href: string;
  label: string;
  icon: ReactNode;
  /** Le bouton central "+" est mis en avant et n'a pas d'état actif. */
  primary?: boolean;
  /** Préfixes d'URL qui ne doivent PAS activer cet onglet. */
  excludes?: string[];
};

const items: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: <DashboardIcon /> },
  // /trades/new appartient au bouton "+", pas à l'onglet Trades.
  { href: "/trades", label: "Trades", icon: <TradesIcon />, excludes: ["/trades/new"] },
  { href: "/trades/new", label: "Nouveau", icon: <PlusIcon className="h-6 w-6" />, primary: true },
  { href: "/accounts", label: "Comptes", icon: <WalletIcon /> },
];

function isActive(pathname: string, item: NavItem) {
  if (item.excludes?.some((p) => pathname.startsWith(p))) return false;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="safe-area-pb fixed bottom-0 left-0 right-0 z-50 border-t border-neutral-200 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-lg items-center justify-around px-2 pb-2 pt-1">
        {items.map((item) =>
          item.primary ? (
            <Link
              key={item.href}
              href={item.href}
              aria-label={item.label}
              className="-mt-5 flex h-14 w-14 items-center justify-center rounded-full bg-black text-white shadow-lg transition active:scale-95"
            >
              {item.icon}
            </Link>
          ) : (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] font-medium transition ${
                isActive(pathname, item) ? "text-black" : "text-neutral-400"
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </Link>
          ),
        )}
      </div>
    </nav>
  );
}
