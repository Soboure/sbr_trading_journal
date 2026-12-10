/** Section "Fonctionnement" (fond gris clair) : trois étapes avec de grands chiffres, puis un lien vers le guide complet. */
import Link from "next/link";
import { buttonStyles } from "@/components/ui/button";

const STEPS = [
  {
    title: "Créez votre compte",
    text: "Inscription gratuite avec votre email, en moins d'une minute.",
  },
  {
    title: "Ajoutez vos comptes de trading",
    text: "Réel, démo ou challenge : un compte par stratégie ou par broker.",
  },
  {
    title: "Saisissez vos trades",
    text: "Après chaque trade, notez le résultat. Le dashboard se met à jour tout seul.",
  },
];

export function Steps() {
  return (
    <section id="fonctionnement" className="bg-neutral-100 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 className="font-heading text-4xl font-extrabold tracking-[-0.025em] text-neutral-950 sm:text-5xl lg:text-6xl">
          Prêt en trois étapes.
        </h2>

        <ol className="mt-16 grid gap-12 md:grid-cols-3 md:gap-8">
          {STEPS.map((s, i) => (
            <li key={s.title}>
              <span aria-hidden="true" className="block font-heading text-7xl font-extrabold leading-none tracking-tighter text-neutral-300">
                {i + 1}
              </span>
              <h3 className="mt-6 font-heading text-2xl font-bold tracking-tight text-neutral-950">{s.title}</h3>
              <p className="mt-3 text-lg leading-relaxed text-neutral-600">{s.text}</p>
            </li>
          ))}
        </ol>

        <Link href="/comment-ca-marche" className={buttonStyles({ size: "lg", pill: true, className: "mt-14" })}>
          Lire le guide complet
        </Link>
      </div>
    </section>
  );
}
