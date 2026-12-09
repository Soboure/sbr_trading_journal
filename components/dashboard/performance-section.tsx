/**
 * "Performance" : le P&L découpé par stratégie, session, paire et timeframe.
 * Server Component : il calcule les tableaux (lib/trade-breakdowns.ts) et les passe aux graphiques.
 * Chaque carte répond à "où est-ce que je gagne, où est-ce que je perds ?".
 */
import { Card, CardHeader } from "@/components/ui/card";
import { pnlByPair, pnlBySession, pnlByStrategy, pnlByTimeframe, type AnalyticsTrade, type GroupStat } from "@/lib/trade-breakdowns";
import { ChartEmpty } from "./chart-empty";
import { PnlBarChart } from "./pnl-bar-chart";

function ChartCard({ title, data, note }: { title: string; data: GroupStat[]; note?: string }) {
  return (
    <Card>
      <CardHeader title={title} />
      {data.length > 0 ? <PnlBarChart data={data} title={title} /> : <ChartEmpty />}
      {note && <p className="mt-3 text-xs text-neutral-400">{note}</p>}
    </Card>
  );
}

export function PerformanceSection({ trades }: { trades: AnalyticsTrade[] }) {
  const pairs = pnlByPair(trades);

  return (
    <section className="space-y-4">
      <h2 className="text-sm font-semibold text-neutral-900">Performance</h2>
      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title="P&L par stratégie" data={pnlByStrategy(trades)} />
        <ChartCard title="P&L par session" data={pnlBySession(trades)} />
        <ChartCard
          title="P&L par paire"
          data={pairs.data}
          note={pairs.hiddenCount > 0 ? `${pairs.data.length} paires les plus tradées affichées (+ ${pairs.hiddenCount} autre${pairs.hiddenCount > 1 ? "s" : ""}).` : undefined}
        />
        <ChartCard title="P&L par timeframe" data={pnlByTimeframe(trades)} />
      </div>
    </section>
  );
}
