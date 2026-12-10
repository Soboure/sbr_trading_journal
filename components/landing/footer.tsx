/** Pied de page (fond noir) avec l'avertissement sur les risques du trading. */
import Link from "next/link";
import { Brand } from "@/components/layout/brand";

export function LandingFooter() {
  return (
    <footer className="border-t border-white/10 bg-black py-10">
      <div className="mx-auto max-w-7xl space-y-4 px-4 text-center sm:px-6 lg:px-8">
        <Link href="/" aria-label="SBR Trading — accueil" className="mb-4 inline-block">
          <Brand tone="dark" stacked />
        </Link>
        <nav className="flex flex-wrap justify-center gap-x-8 gap-y-2 text-sm text-neutral-400" aria-label="Pied de page">
          <Link href="/comment-ca-marche" className="transition hover:text-white">Comment ça marche</Link>
          <Link href="/#faq" className="transition hover:text-white">FAQ</Link>
          <Link href="/login" className="transition hover:text-white">Se connecter</Link>
        </nav>
        <p className="text-sm text-neutral-500">
          © {new Date().getFullYear()} SBR TRADING. Le trading comporte des risques de perte en capital.
        </p>
      </div>
    </footer>
  );
}
