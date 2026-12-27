/**
 * Contenu du guide "Comment ça marche" : une liste de sections numérotées.
 * Pour modifier un texte ou ajouter une section, il suffit d'éditer GUIDE_SECTIONS ci-dessous.
 * Les définitions des indicateurs reprennent EXACTEMENT les formules du code (lib/trade-metrics.ts).
 */
import type { ReactNode } from "react";

export type GuideSection = { id: string; title: string; body: ReactNode };

/** Encadré "Astuce" (gris) ou "À retenir" (noir). */
function Note({ tone = "tip", children }: { tone?: "tip" | "key"; children: ReactNode }) {
  const styles = tone === "key" ? "bg-black text-white" : "bg-neutral-100 text-neutral-800";
  return (
    <p className={`rounded-2xl px-5 py-4 text-base leading-relaxed ${styles}`}>
      <strong className="font-semibold">{tone === "key" ? "À retenir : " : "Astuce : "}</strong>
      {children}
    </p>
  );
}

/** Liste de définitions "terme : explication". */
function Terms({ items }: { items: { term: string; text: ReactNode }[] }) {
  return (
    <dl className="divide-y divide-neutral-200 rounded-2xl border border-neutral-200">
      {items.map((item) => (
        <div key={item.term} className="grid gap-1 px-5 py-4 sm:grid-cols-[170px_1fr] sm:gap-6">
          <dt className="font-semibold text-neutral-950">{item.term}</dt>
          <dd className="text-neutral-600">{item.text}</dd>
        </div>
      ))}
    </dl>
  );
}

export const GUIDE_SECTIONS: GuideSection[] = [
  {
    id: "compte",
    title: "Créer votre compte",
    body: (
      <>
        <p>
          Cliquez sur <strong>S&apos;inscrire</strong>, puis renseignez votre nom, votre email et un mot de passe
          (8 caractères minimum). Vous arrivez directement sur votre dashboard.
        </p>
        <p>
          Deux stratégies sont créées automatiquement : <strong>AUCUNE</strong> (pour les trades sans méthode précise) et{" "}
          <strong>SMC</strong>. Vous pourrez les renommer ou en ajouter d&apos;autres.
        </p>
      </>
    ),
  },
  {
    id: "comptes-trading",
    title: "Ajouter votre compte de trading",
    body: (
      <>
        <p>
          Ouvrez <strong>Comptes</strong>, puis <strong>Ajouter un compte</strong>. Indiquez un nom (par exemple « Compte
          principal »), votre broker, le type de compte (<strong>Démo</strong>, <strong>Réel</strong> ou{" "}
          <strong>Prop Firm</strong>), la devise et le solde de départ.
        </p>
        <p>Chaque trade est rattaché à un compte : il faut donc en créer au moins un avant de noter votre premier trade.</p>
        <Note>
          Séparez votre compte démo et votre compte réel. Ainsi leurs statistiques ne se mélangent pas, et vous pouvez
          filtrer le dashboard sur l&apos;un ou l&apos;autre.
        </Note>
      </>
    ),
  },
  {
    id: "strategies",
    title: "Préparer vos stratégies",
    body: (
      <>
        <p>
          Dans <strong>Stratégies</strong>, ajoutez les méthodes que vous utilisez (Breakout, Pullback, SMC…). Vous pouvez
          les renommer ou les supprimer à tout moment.
        </p>
        <p>
          Supprimer une stratégie ne supprime <strong>pas</strong> ses trades : ils sont simplement conservés sans
          stratégie.
        </p>
      </>
    ),
  },
  {
    id: "ajouter-trade",
    title: "Ajouter un trade",
    body: (
      <>
        <p>
          Appuyez sur <strong>Nouveau trade</strong> (le bouton vert, ou le « + » sur téléphone). Le formulaire est
          découpé en cinq blocs :
        </p>
        <Terms
          items={[
            {
              term: "Setup",
              text: "Le compte, la stratégie, la paire ou l'actif (EURUSD, XAUUSD, Volatility 25 Index…), le sens (BUY ou SELL), le timeframe, la session et la date d'ouverture.",
            },
            {
              term: "Exécution",
              text: "Prix d'entrée, taille de lot, Stop Loss, Take Profit, risque en dollars et en pourcentage. Le ratio risque/récompense se calcule tout seul si vous le laissez vide. Dès que l'entrée et le TP ou le SL sont saisis, la distance en pips s'affiche.",
            },
            {
              term: "Résultat",
              text: "Activez « Trade clôturé » seulement si le trade est terminé. Indiquez alors le gain ou la perte en dollars (négatif pour une perte) et le type de clôture : TP, SL, BE (break-even) ou PARTIAL.",
            },
            {
              term: "Psychologie",
              text: "Votre émotion au moment de l'entrée (Serein, Confiant, Stressé, Impulsif, FOMO, Hésitant) et si vous avez respecté votre plan.",
            },
            {
              term: "Photos et notes",
              text: "Pourquoi vous êtes entré, ce que vous retenez, et deux photos du graphique : une avant (quand vous prenez le trade) et une après (pour voir le résultat). PNG, JPEG ou WebP, 20 Mo maximum. La photo d'après peut s'ajouter plus tard avec « Modifier ».",
            },
          ]}
        />
        <Note>Notez le trade dès que vous l&apos;ouvrez : l&apos;émotion et la raison d&apos;entrée sont bien plus fiables à chaud que le soir.</Note>
      </>
    ),
  },
  {
    id: "pips",
    title: "Le résultat en pips, calculé pour vous",
    body: (
      <>
        <p>
          Quand vous saisissez le prix d&apos;entrée et le Take Profit, le champ <strong>Résultat (pips)</strong> se remplit
          automatiquement dès que le trade est marqué comme clôturé :
        </p>
        <Terms
          items={[
            { term: "Clôture TP", text: "Distance entre l'entrée et le Take Profit (résultat positif)." },
            { term: "Clôture SL", text: "Distance entre l'entrée et le Stop Loss (résultat négatif)." },
            { term: "Break-even", text: "0 pip." },
            { term: "Clôture partielle", text: "Pas de calcul : saisissez les pips réellement obtenus." },
          ]}
        />
        <p>
          La taille d&apos;un pip suit les conventions courantes : 0,0001 pour la plupart des paires Forex, 0,01 pour les
          paires en yen, 0,1 pour l&apos;or, et 1 point pour les indices, les cryptomonnaies et les indices synthétiques.
        </p>
        <Note tone="key">
          C&apos;est une estimation : certains brokers comptent autrement. Vous pouvez corriger la valeur à la main ; l&apos;application
          cesse alors de la recalculer, et un bouton « Recalculer automatiquement » permet de revenir au calcul.
        </Note>
      </>
    ),
  },
  {
    id: "cloturer",
    title: "Clôturer un trade ouvert",
    body: (
      <>
        <p>
          Un trade enregistré sans « Trade clôturé » reste <strong>ouvert</strong>. Pour le terminer : ouvrez-le depuis{" "}
          <strong>Trades</strong>, cliquez sur <strong>Modifier</strong>, activez « Trade clôturé », saisissez le gain ou la
          perte et le type de clôture, puis enregistrez.
        </p>
        <Note tone="key">
          Seuls les trades clôturés comptent dans le P&amp;L, les statistiques et la courbe d&apos;equity. Tant qu&apos;un trade est
          ouvert, il n&apos;a pas de résultat.
        </Note>
      </>
    ),
  },
  {
    id: "dashboard",
    title: "Lire votre dashboard",
    body: (
      <>
        <p>Le dashboard résume vos résultats. Voici ce que chaque indicateur signifie :</p>
        <Terms
          items={[
            { term: "P&L total", text: "La somme des gains et des pertes de vos trades clôturés." },
            { term: "Win Rate", text: "Le pourcentage de trades gagnants parmi les trades clôturés. Un break-even ne compte pas comme gagnant." },
            { term: "Profit Factor", text: "Gains totaux divisés par pertes totales. Au-dessus de 1, vous gagnez plus que vous ne perdez." },
            { term: "Expectancy", text: "Le gain moyen par trade clôturé, en dollars." },
            { term: "R moyen", text: "La moyenne de (profit ÷ risque). +1R signifie que vous avez gagné autant que ce que vous aviez risqué." },
            { term: "Meilleur / pire trade", text: "Votre plus gros gain et votre plus grosse perte." },
            { term: "Plan respecté", text: "Le pourcentage de trades pour lesquels vous avez suivi votre plan." },
            { term: "Courbe d'equity", text: "Votre P&L cumulé, trade après trade. Une courbe qui monte régulièrement vaut mieux qu'un gros gain isolé." },
          ]}
        />
        <p>
          En haut du dashboard, choisissez un <strong>compte</strong> et une <strong>période</strong> (7, 30, 90 jours ou
          tout) : tous les chiffres et graphiques se mettent à jour.
        </p>
      </>
    ),
  },
  {
    id: "sessions",
    title: "Les sessions de marché",
    body: (
      <>
        <p>
          Le bloc <strong>Sessions de marché</strong> indique si Sydney, Tokyo, Londres et New York sont ouvertes, et le temps
          restant avant leur fermeture (ou leur ouverture). Les heures s&apos;affichent dans le fuseau horaire de votre appareil.
        </p>
        <p>
          Le week-end, du vendredi 17 h au dimanche 17 h (heure de New York), le marché Forex est fermé et le bloc vous le
          signale. Quand Londres et New York sont ouvertes en même temps, un message l&apos;indique : c&apos;est en général la
          période de plus forte activité.
        </p>
        <Note>Les horaires sont indicatifs : 8 h–17 h à Londres, New York et Sydney, 9 h–18 h à Tokyo (heure locale de chaque ville).</Note>
      </>
    ),
  },
  {
    id: "analyser",
    title: "Analyser vos performances",
    body: (
      <>
        <p>Sous la courbe, les graphiques répondent à la question « où est-ce que je gagne, où est-ce que je perds ? » :</p>
        <Terms
          items={[
            { term: "Par stratégie, session, paire, timeframe", text: "Le P&L de chaque catégorie. Une barre verte gagne, une barre rouge perd. Survolez-la pour voir le nombre de trades." },
            { term: "Respect du plan", text: "Compare le gain moyen par trade quand vous suivez votre plan et quand vous ne le suivez pas." },
            { term: "Émotions", text: "La répartition de vos émotions, et ce que chacune vous rapporte ou vous coûte." },
          ]}
        />
        <Note tone="key">
          Ne tirez aucune conclusion avec 5 ou 10 trades : le hasard pèse trop. Attendez au moins 20 à 30 trades clôturés par
          catégorie avant de changer votre façon de trader.
        </Note>
      </>
    ),
  },
  {
    id: "retrouver",
    title: "Retrouver et filtrer vos trades",
    body: (
      <>
        <p>
          La page <strong>Trades</strong> liste vos opérations, 20 par page. Deux onglets : <strong>Tous</strong> et{" "}
          <strong>Trades ouverts</strong> (ceux qui attendent d&apos;être clôturés).
        </p>
        <p>
          Le panneau <strong>Filtres</strong> se combine à volonté : compte, paire, stratégie, session, timeframe, sens,
          émotion, plan respecté et période. Cliquez sur un trade pour voir son détail, ses photos avant/après et vos notes.
        </p>
      </>
    ),
  },
  {
    id: "habitudes",
    title: "Les bonnes habitudes",
    body: (
      <>
        <Terms
          items={[
            { term: "Notez à chaud", text: "Remplissez le trade juste après l'entrée, puis complétez le résultat à la clôture." },
            { term: "Soyez honnête", text: "L'émotion « FOMO » ou « Impulsif » n'est pas une faute à cacher : c'est exactement ce que le journal sert à repérer." },
            { term: "Faites une revue", text: "Une fois par semaine, regardez vos graphiques de discipline et vos trades hors plan." },
            { term: "Gardez des stratégies claires", text: "Mieux vaut peu de stratégies bien nommées que beaucoup de catégories floues." },
          ]}
        />
        <p className="text-sm text-neutral-500">
          Le trading comporte des risques de perte en capital. SBR TRADING est un outil de suivi personnel : il ne fournit aucun
          conseil en investissement.
        </p>
      </>
    ),
  },
];
