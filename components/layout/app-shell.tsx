/**
 * Structure commune de toute la zone connectée.
 *
 *  - Ordinateur / tablette (≥ 768 px) : menu latéral fixe à gauche + contenu large à droite.
 *  - Mobile : en-tête compact en haut + barre de navigation en bas.
 *
 * Server Component : il ne fait que de la mise en page. L'utilisateur lui est fourni par
 * app/(app)/layout.tsx, qui s'occupe de vérifier la session.
 */
import Link from "next/link";
import { signOutAction } from "@/app/(app)/actions";
import { buttonStyles } from "@/components/ui/button";
import { HeartIcon, PlusIcon, RulesIcon } from "@/components/ui/icons";
import { Brand } from "./brand";
import { BottomNav } from "./bottom-nav";
import { NEW_TRADE_HREF, RULES_HREF } from "./nav-items";
import { SidebarNav } from "./sidebar-nav";
import { ThemeToggle } from "./theme-toggle";
import type { Theme } from "@/lib/theme";

type Props = {
  user: { name: string; email?: string | null };
  theme: Theme;
  children: React.ReactNode;
};

/** Page de don (elle affiche le bouton de paiement SasPay). */
const DONATION_PAGE_HREF = "/don";

/** "Soboure YESSOUFOU" → "SY" */
function getInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

function SignOutForm({ className }: { className?: string }) {
  return (
    <form action={signOutAction}>
      <button type="submit" className={className}>
        Déconnexion
      </button>
    </form>
  );
}

export function AppShell({ user, theme, children }: Props) {
  return (
    <div className="min-h-screen bg-neutral-50 md:pl-64">
      {/* ── Menu latéral (≥ md) ── */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-neutral-200 bg-white md:flex">
        <div className="px-5 py-5">
          <Link href="/dashboard" aria-label="Retour au dashboard">
            <Brand />
          </Link>
        </div>

        <div className="space-y-5 px-3">
          <Link href={NEW_TRADE_HREF} className={buttonStyles({ fullWidth: true })}>
            <PlusIcon className="h-4 w-4" />
            Nouveau trade
          </Link>
          <div className="space-y-1">
            <SidebarNav />
            {/* Don libre : mène à la page /don, qui présente le projet avant le paiement SasPay */}
            <Link
              href={DONATION_PAGE_HREF}
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-900"
            >
              <HeartIcon className="h-5 w-5" />
              Faire un don
            </Link>
          </div>
        </div>

        {/* Aide, en bas du menu */}
        <div className="mt-auto space-y-1 px-3 pb-3">
          <ThemeToggle initialTheme={theme} variant="sidebar" />
          <Link
            href="/comment-ca-marche"
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-900"
          >
            <span aria-hidden="true" className="flex h-5 w-5 items-center justify-center rounded-full border border-current text-xs">?</span>
            Comment ça marche
          </Link>
        </div>

        {/* Utilisateur connecté, en bas du menu */}
        <div className="border-t border-neutral-200 p-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-neutral-900 text-xs font-semibold text-white">
              {getInitials(user.name)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-neutral-900">{user.name}</p>
              {user.email && <p className="truncate text-xs text-neutral-500">{user.email}</p>}
            </div>
          </div>
          <SignOutForm className="mt-3 w-full rounded-lg border border-neutral-200 px-3 py-2 text-xs font-medium text-neutral-600 transition hover:bg-neutral-50" />
        </div>
      </aside>

      {/* ── En-tête mobile (< md) ── */}
      <header className="sticky top-0 z-40 border-b border-neutral-200 bg-white/90 backdrop-blur-md md:hidden">
        <div className="flex items-center justify-between px-4 py-3">
          <Link href="/dashboard" aria-label="Retour au dashboard">
            <Brand />
          </Link>
          <div className="flex items-center gap-2">
            <ThemeToggle initialTheme={theme} variant="icon" />
            {/* Mes règles : à relire avant de trader */}
            <Link
              href={RULES_HREF}
              aria-label="Mes règles"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-neutral-200 text-neutral-700 transition active:bg-neutral-100"
            >
              <RulesIcon className="h-4 w-4" />
            </Link>
            <Link
              href={DONATION_PAGE_HREF}
              aria-label="Faire un don"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-neutral-200 text-neutral-700 transition active:bg-neutral-100"
            >
              <HeartIcon className="h-4 w-4" />
            </Link>
            <SignOutForm className="rounded-lg border border-neutral-200 px-3 py-1.5 text-xs font-medium text-neutral-600 transition active:bg-neutral-100" />
          </div>
        </div>
      </header>

      {/* ── Contenu : large et centré, avec de l'air ── */}
      <main className="mx-auto w-full max-w-5xl px-4 pb-28 pt-6 sm:px-6 md:pb-12 md:pt-8 lg:px-10">
        {children}
      </main>

      <BottomNav />
    </div>
  );
}
