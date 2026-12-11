/**
 * Layout des pages publiques d'authentification (/login et /register) :
 * le logo au-dessus d'une carte blanche centrée sur fond gris.
 * Le groupe "(auth)" n'apparaît pas dans l'URL.
 */
import Link from "next/link";
import { Brand } from "@/components/layout/brand";
import { ThemeRoot } from "@/components/layout/theme-root";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <ThemeRoot>
    <main className="flex min-h-screen flex-col items-center justify-center bg-neutral-50 px-4 py-10">
      <Link href="/" aria-label="Retour à l'accueil" className="mb-8">
        <Brand stacked />
      </Link>
      <div className="w-full max-w-sm rounded-2xl border border-neutral-200 bg-white p-8 shadow-sm">{children}</div>
      <Link href="/" className="mt-6 text-xs text-neutral-400 hover:text-neutral-700">
        ← Retour à l&apos;accueil
      </Link>
    </main>
    </ThemeRoot>
  );
}
