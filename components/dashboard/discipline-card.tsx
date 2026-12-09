/**
 * Comparaison "plan respecté" / "plan non respecté" : gain moyen, P&L total, taux de réussite.
 * Server Component : de l'affichage pur, calculé par planDiscipline() (lib/trade-breakdowns.ts).
 */
import { Card, CardHeader } from "@/components/ui/card";
import { formatSigned } from "@/lib/format";
import type { GroupStat } from "@/lib/trade-breakdowns";

/** Sous ce nombre de trades clôturés dans un groupe, la comparaison n'est pas fiable. */
const MIN_SAMPLE = 5;

const money = (value: number | null) => (value === null ? "—" : `${formatSigned(value)} $`);
const tone = (value: number | null) =>
  value === null || value === 0 ? "text-neutral-900" : value > 0 ? "text-emerald-600" : "text-red-600";

function Column({ stat, dot }: { stat: GroupStat; dot: string }) {
  return (
    <div className="rounded-2xl bg-neutral-50 p-4">
      <p className="flex items-center gap-2 text-sm font-semibold text-neutral-900">
        <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-full ${dot}`} />
        {stat.label}
      </p>

      <p className={`mt-4 font-heading text-3xl font-extrabold tracking-tight ${tone(stat.avgPnl)}`}>{money(stat.avgPnl)}</p>
      <p className="text-xs text-neutral-500">gain moyen par trade</p>

      <dl className="mt-4 space-y-1.5 text-sm">
        <div className="flex justify-between">
          <dt className="text-neutral-500">P&amp;L total</dt>
          <dd className={`font-medium ${tone(stat.closedTrades ? stat.pnl : null)}`}>{stat.closedTrades ? money(stat.pnl) : "—"}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-neutral-500">Win rate</dt>
          <dd className="font-medium text-neutral-900">{stat.winRate === null ? "—" : `${stat.winRate.toFixed(0)} %`}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-neutral-500">Trades clôturés</dt>
          <dd className="font-medium text-neutral-900">{stat.closedTrades}</dd>
        </div>
      </dl>
    </div>
  );
}

/** La phrase de conclusion : un simple constat chiffré, avec une mise en garde sur la taille de l'échantillon. */
function insight(respected: GroupStat, notRespected: GroupStat): string | null {
  if (respected.avgPnl === null || notRespected.avgPnl === null) {
    return "Pas encore assez de données : il faut des trades clôturés dans les deux groupes pour comparer.";
  }
  const diff = round(respected.avgPnl - notRespected.avgPnl);
  if (diff > 0) {
    return `Quand tu respectes ton plan, ton gain moyen par trade est supérieur de ${diff} $ (${formatSigned(respected.avgPnl)} $ contre ${formatSigned(notRespected.avgPnl)} $).`;
  }
  if (diff < 0) {
    return `Sur cette période, tes trades hors plan ont un gain moyen plus élevé de ${Math.abs(diff)} $ (${formatSigned(notRespected.avgPnl)} $ contre ${formatSigned(respected.avgPnl)} $). Ce résultat peut être dû au hasard : regarde-le sur davantage de trades avant d'en tirer une conclusion.`;
  }
  return "Ton gain moyen par trade est identique avec et sans respect du plan.";
}

const round = (n: number) => Math.round(n * 100) / 100;

export function DisciplineCard({ respected, notRespected }: { respected: GroupStat; notRespected: GroupStat }) {
  const smallSample =
    respected.closedTrades > 0 &&
    notRespected.closedTrades > 0 &&
    Math.min(respected.closedTrades, notRespected.closedTrades) < MIN_SAMPLE;

  return (
    <Card>
      <CardHeader title="Respect du plan" />
      <div className="grid gap-3 sm:grid-cols-2">
        <Column stat={respected} dot="bg-emerald-500" />
        <Column stat={notRespected} dot="bg-amber-500" />
      </div>

      <p className="mt-4 text-sm leading-relaxed text-neutral-700">{insight(respected, notRespected)}</p>
      {smallSample && (
        <p className="mt-2 text-xs text-neutral-400">
          Échantillon réduit (moins de {MIN_SAMPLE} trades clôturés dans un groupe) : à confirmer avec plus de données.
        </p>
      )}
    </Card>
  );
}
