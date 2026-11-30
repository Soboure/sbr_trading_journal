import { requireUserId } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { StatCard } from "@/components/ui/stat-card";
import { Card, CardHeader } from "@/components/ui/card";
import { TradeCard } from "@/components/trades/trade-card";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default async function DashboardPage() {
  const userId = await requireUserId();

  const strategies = await prisma.strategy.findMany({
    where: { userId },
    orderBy: { name: "asc" },
  });

  // Mock data pour le front (sera remplacé par de vrais calculs)
  const mockStats = {
    totalPnl: 0,
    winrate: 0,
    tradesCount: 0,
    avgRr: 0,
  };

  const recentTrades: any[] = [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-neutral-900">Dashboard</h1>
        <p className="mt-1 text-sm text-neutral-500">Vue d'ensemble de ta performance</p>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 gap-3">
        <StatCard
          label="P&L total"
          value={`${mockStats.totalPnl >= 0 ? "+" : ""}${mockStats.totalPnl.toFixed(2)}$`}
          trend={mockStats.totalPnl >= 0 ? "up" : "down"}
          sub="Tous comptes"
        />
        <StatCard
          label="Winrate"
          value={`${mockStats.winrate}%`}
          trend={mockStats.winrate >= 50 ? "up" : "down"}
          sub={`${mockStats.tradesCount} trades`}
        />
        <StatCard
          label="Trades"
          value={String(mockStats.tradesCount)}
          sub="Ce mois"
        />
        <StatCard
          label="Avg R:R"
          value={mockStats.avgRr.toFixed(1)}
          sub="Risk / Reward"
        />
      </div>

      {/* Stratégies */}
      <Card>
        <CardHeader title="Stratégies actives" />
        <div className="flex flex-wrap gap-2">
          {strategies.length === 0 ? (
            <p className="text-sm text-neutral-400">Aucune stratégie</p>
          ) : (
            strategies.map((s) => (
              <span
                key={s.id}
                className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-medium text-neutral-700"
              >
                {s.name}
              </span>
            ))
          )}
        </div>
      </Card>

      {/* Derniers trades */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-neutral-900">Derniers trades</h2>
          <Link href="/trades" className="text-xs font-medium text-neutral-500">
            Voir tout
          </Link>
        </div>

        {recentTrades.length === 0 ? (
          <Card className="flex flex-col items-center gap-3 py-10 text-center">
            <p className="text-sm text-neutral-500">Aucun trade pour le moment</p>
            <Link href="/trades/new">
              <Button>Ajouter mon premier trade</Button>
            </Link>
          </Card>
        ) : (
          <div className="space-y-3">
            {recentTrades.map((t) => (
              <TradeCard key={t.id} trade={t} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
