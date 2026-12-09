/**
 * "Discipline et psychologie" : l'effet du respect du plan et des émotions sur les résultats.
 * C'est ici que le journal sert vraiment : repérer quelles émotions coûtent de l'argent.
 */
import { Card, CardHeader } from "@/components/ui/card";
import { emotionDistribution, planDiscipline, pnlByEmotion, type AnalyticsTrade } from "@/lib/trade-breakdowns";
import { ChartEmpty } from "./chart-empty";
import { DisciplineCard } from "./discipline-card";
import { EmotionDonut } from "./emotion-donut";
import { PnlBarChart } from "./pnl-bar-chart";

export function DisciplineSection({ trades }: { trades: AnalyticsTrade[] }) {
  const { respected, notRespected } = planDiscipline(trades);
  const shares = emotionDistribution(trades);
  const byEmotion = pnlByEmotion(trades);

  return (
    <section className="space-y-4">
      <h2 className="text-sm font-semibold text-neutral-900">Discipline et psychologie</h2>

      <div className="grid gap-4 lg:grid-cols-2">
        <DisciplineCard respected={respected} notRespected={notRespected} />

        <Card>
          <CardHeader title="Répartition des émotions" />
          {shares.length > 0 ? <EmotionDonut shares={shares} /> : <ChartEmpty message="Aucun trade sur cette période." />}
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader title="P&L par émotion" />
          {byEmotion.length > 0 ? <PnlBarChart data={byEmotion} title="P&L par émotion" /> : <ChartEmpty />}
        </Card>
      </div>
    </section>
  );
}
