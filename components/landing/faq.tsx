/** FAQ (fond blanc) : des <details> natifs, accessibles et sans JavaScript. */
const QUESTIONS = [
  {
    q: "Est-ce vraiment gratuit ?",
    a: "Oui. SBR TRADING est un journal de trading gratuit : vous vous inscrivez et vous l'utilisez, sans carte bancaire.",
  },
  {
    q: "Dois-je connecter mon broker ?",
    a: "Non. La saisie est entièrement manuelle : vous notez vos trades vous-même, ce qui vous oblige aussi à réfléchir à chacun d'eux.",
  },
  {
    q: "Mes données sont-elles privées ?",
    a: "Chaque utilisateur ne voit que ses propres comptes, stratégies et trades. Personne d'autre n'y a accès depuis l'application.",
  },
  {
    q: "Quels actifs puis-je suivre ?",
    a: "Tous : paires Forex, or, indices ou indices synthétiques. La paire est un simple champ texte que vous remplissez librement.",
  },
  {
    q: "Puis-je suivre plusieurs comptes ?",
    a: "Oui. Vous pouvez créer autant de comptes que nécessaire (démo, réel, prop firm) et filtrer vos statistiques par compte.",
  },
  {
    q: "Puis-je l'utiliser sur mon téléphone ?",
    a: "Oui. L'interface s'adapte au mobile pour noter un trade juste après l'avoir pris, comme sur ordinateur.",
  },
];

export function Faq() {
  return (
    <section id="faq" className="bg-white py-20 sm:py-28">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <h2 className="font-heading text-4xl font-extrabold tracking-[-0.025em] text-neutral-950 sm:text-5xl lg:text-6xl">
          Questions fréquentes
        </h2>

        <div className="mt-12 divide-y divide-neutral-200 border-y border-neutral-200">
          {QUESTIONS.map((item) => (
            <details key={item.q} className="group py-6">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 font-heading text-xl font-bold tracking-tight text-neutral-950 [&::-webkit-details-marker]:hidden">
                {item.q}
                <span aria-hidden="true" className="text-3xl font-light text-neutral-400 transition group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-4 max-w-2xl text-lg leading-relaxed text-neutral-600">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
