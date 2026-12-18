"use client";

/**
 * Barre de navigation du bas — MOBILE uniquement (masquée dès `md`, remplacée par le menu latéral).
 * Client Component car elle utilise `usePathname()` pour savoir quelle page est active.
 */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { PlusIcon } from "@/components/ui/icons";
import { NAV_ITEMS, NEW_TRADE_HREF, isActive } from "./nav-items";

// Sur mobile on garde 3 éléments + le bouton "+" : Dashboard, Trades, (+), Comptes.
// (« Mes règles » est accessible depuis l'en-tête mobile.)
const MOBILE_ITEMS = NAV_ITEMS.filter((i) => i.href !== "/settings/strategies" && i.href !== "/rules");
const LEFT_ITEMS = MOBILE_ITEMS.slice(0, 2); // Dashboard, Trades
const RIGHT_ITEMS = MOBILE_ITEMS.slice(2); // Comptes

export function BottomNav() {
  const pathname = usePathname();

  const renderItem = (item: (typeof NAV_ITEMS)[number]) => (
    <Link
      key={item.href}
      href={item.href}
      aria-current={isActive(pathname, item) ? "page" : undefined}
      className={`flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] font-medium transition ${
        isActive(pathname, item) ? "text-black" : "text-neutral-400"
      }`}
    >
      {item.icon}
      <span>{item.label}</span>
    </Link>
  );

  return (
    <nav className="safe-area-pb fixed inset-x-0 bottom-0 z-50 border-t border-neutral-200 bg-white/95 backdrop-blur-md md:hidden">
      <div className="mx-auto flex max-w-md items-center justify-around px-2 pb-1 pt-1">
        {LEFT_ITEMS.map(renderItem)}
        <Link
          href={NEW_TRADE_HREF}
          aria-label="Nouveau trade"
          className="-mt-6 flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-black text-white shadow-lg ring-4 ring-white transition active:scale-95"
        >
          <PlusIcon className="h-6 w-6" />
        </Link>
        {RIGHT_ITEMS.map(renderItem)}
      </div>
    </nav>
  );
}
