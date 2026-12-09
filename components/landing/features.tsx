/** Grille des fonctionnalités (fond blanc) : 6 cartes, dont une mise en avant en noir. */
const FEATURES = [
  {
    title: "Journal de trades",
    text: "Enregistrez chaque trade avec son résultat, votre émotion et vos notes pour comprendre votre décision plus tard.",
  },
  {
    title: "Plusieurs comptes",
    text: "Séparez votre compte réel, votre démo et vos challenges. Filtrez le dashboard en un clic.",
  },
  {
    title: "Statistiques claires",
    text: "P&L net, taux de réussite, profit factor et expectancy calculés automatiquement à chaque nouveau trade.",
    highlight: true,
  },
  {
    title: "Courbe d'equity",
    text: "Visualisez la progression de votre capital et repérez les périodes où vous avez perdu le fil.",
  },
  {
    title: "Historique complet",
    text: "Retrouvez vos derniers trades et revenez sur chaque décision, avec vos notes et votre capture d'écran.",
  },
  {
    title: "Espace personnel",
    text: "Vos données sont à vous. Aucun autre utilisateur ne peut consulter vos comptes ni vos trades.",
  },
];

export function Features() {
  return (
    <section id="fonctionnalites" className="bg-white py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 className="max-w-3xl font-heading text-4xl font-extrabold leading-[1.02] tracking-[-0.025em] text-neutral-950 sm:text-5xl lg:text-6xl">
          Tout ce qu&apos;il faut pour analyser vos trades, rien de plus.
        </h2>

        <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className={`rounded-3xl border p-7 sm:p-8 ${
                f.highlight ? "border-black bg-black text-white" : "border-neutral-200 bg-white text-neutral-950"
              }`}
            >
              <h3 className="font-heading text-2xl font-bold tracking-tight">{f.title}</h3>
              <p className={`mt-4 leading-relaxed ${f.highlight ? "text-neutral-300" : "text-neutral-600"}`}>{f.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
