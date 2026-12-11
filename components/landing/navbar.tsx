/** Barre de navigation de la page d'accueil (fond noir) : logo, ancres, connexion et inscription. */
import Link from "next/link";
import { buttonStyles } from "@/components/ui/button";
import { Brand } from "@/components/layout/brand";

// Les ancres commencent par "/" : elles marchent aussi depuis la page "Comment ça marche".
const LINKS = [
  { href: "/#fonctionnalites", label: "Fonctionnalités" },
  { href: "/comment-ca-marche", label: "Comment ça marche" },
  { href: "/#faq", label: "FAQ" },
];

export function LandingNavbar({ isLoggedIn }: { isLoggedIn: boolean }) {
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-black text-white">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" aria-label="SBR Trading — accueil">
          <Brand tone="dark" />
        </Link>

        <nav className="hidden items-center gap-8 lg:flex" aria-label="Sections">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="text-sm font-medium text-neutral-300 transition hover:text-white">
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-4">
          {isLoggedIn ? (
            <Link href="/dashboard" className={buttonStyles({ variant: "light", pill: true })}>
              Ouvrir le dashboard
            </Link>
          ) : (
            <>
              <Link href="/login" className="px-2 text-sm font-medium text-neutral-300 transition hover:text-white">
                Se connecter
              </Link>
              <Link href="/register" className={buttonStyles({ variant: "light", pill: true })}>
                S&apos;inscrire
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
