/**
 * Page d'accueil publique ("/").
 * Provisoire : la vraie landing page (hero, fonctionnalités, FAQ) viendra à l'étape 7.
 * Page statique : elle ne lit ni la base de données ni la session.
 */
import Link from "next/link";
import { buttonStyles } from "@/components/ui/button";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-white px-6 text-center">
      <p className="text-xs font-medium uppercase tracking-widest text-neutral-400">
        Journal de trading Forex
      </p>
      <h1 className="text-4xl font-bold tracking-tight">SBR TRADING</h1>
      <p className="max-w-sm text-neutral-500">
        Note tes trades, analyse ta discipline et progresse. Gratuit, saisie manuelle, sans
        connexion à ton broker.
      </p>
      <div className="flex gap-3">
        <Link href="/login" className={buttonStyles({ variant: "secondary" })}>
          Connexion
        </Link>
        <Link href="/register" className={buttonStyles()}>
          S&apos;inscrire
        </Link>
      </div>
    </main>
  );
}
