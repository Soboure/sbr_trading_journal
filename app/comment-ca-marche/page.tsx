/**
 * /comment-ca-marche — le guide d'utilisation de la plateforme (page publique).
 * Le contenu est dans components/guide/guide-content.tsx ; cette page ne fait que la mise en page :
 * un sommaire collé à gauche sur grand écran, et les sections numérotées à droite.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { auth } from "@/auth";
import { GUIDE_SECTIONS } from "@/components/guide/guide-content";
import { LandingFooter } from "@/components/landing/footer";
import { LandingNavbar } from "@/components/landing/navbar";
import { buttonStyles } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Comment ça marche — SBR TRADING",
  description: "Le guide pas à pas pour utiliser votre journal de trading : comptes, trades, dashboard et analyse.",
};

export default async function GuidePage() {
  const isLoggedIn = Boolean((await auth())?.user);

  return (
    <>
      <LandingNavbar isLoggedIn={isLoggedIn} />

      <main className="bg-white">
        {/* En-tête noir */}
        <header className="bg-black text-white">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
            <p className="text-sm font-medium uppercase tracking-widest text-neutral-400">Guide d&apos;utilisation</p>
            <h1 className="mt-4 max-w-3xl font-heading text-5xl font-extrabold leading-[1] tracking-[-0.03em] sm:text-6xl">
              Comment ça marche
            </h1>
            <p className="mt-6 max-w-2xl text-xl leading-relaxed text-neutral-400">
              De l&apos;inscription à l&apos;analyse de vos résultats, tout ce qu&apos;il faut savoir pour tenir un journal de
              trading utile, en quelques minutes.
            </p>
          </div>
        </header>

        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[240px_1fr] lg:gap-16 lg:px-8 lg:py-24">
          {/* Sommaire : collé en haut quand on fait défiler (grand écran) */}
          <nav aria-label="Sommaire" className="hidden lg:block">
            <div className="sticky top-28">
              <p className="text-xs font-semibold uppercase tracking-widest text-neutral-400">Sommaire</p>
              <ol className="mt-4 space-y-1 border-l border-neutral-200">
                {GUIDE_SECTIONS.map((s, i) => (
                  <li key={s.id}>
                    <a
                      href={`#${s.id}`}
                      className="-ml-px block border-l-2 border-transparent py-1.5 pl-4 text-sm text-neutral-600 transition hover:border-black hover:text-black"
                    >
                      <span className="mr-2 tabular-nums text-neutral-400">{i + 1}.</span>
                      {s.title}
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          </nav>

          <div className="max-w-3xl space-y-16">
            {GUIDE_SECTIONS.map((section, i) => (
              <section key={section.id} id={section.id} className="scroll-mt-28">
                <div className="flex items-center gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-black font-heading text-lg font-extrabold text-white">
                    {i + 1}
                  </span>
                  <h2 className="font-heading text-3xl font-extrabold tracking-[-0.02em] text-neutral-950 sm:text-4xl">
                    {section.title}
                  </h2>
                </div>
                <div className="mt-6 space-y-5 text-lg leading-relaxed text-neutral-600 sm:pl-[3.75rem]">{section.body}</div>
              </section>
            ))}

            {/* Appel à l'action final */}
            <div className="rounded-3xl bg-black p-8 text-white sm:p-10">
              <p className="font-heading text-3xl font-extrabold tracking-tight">Prêt à noter votre premier trade ?</p>
              <p className="mt-3 text-neutral-400">C&apos;est gratuit, et ça prend moins de deux minutes.</p>
              <Link
                href={isLoggedIn ? "/trades/new" : "/register"}
                className={buttonStyles({ variant: "light", size: "lg", pill: true, className: "mt-6" })}
              >
                {isLoggedIn ? "Ajouter un trade" : "Créer mon journal gratuit"}
              </Link>
            </div>
          </div>
        </div>
      </main>

      <LandingFooter />
    </>
  );
}
