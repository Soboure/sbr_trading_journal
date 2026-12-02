/**
 * /dashboard — vue d'ensemble de la performance.
 *
 * Server Component : il s'exécute sur le serveur et lit directement la base avec Prisma.
 *
 * ⚠️ PROVISOIRE : les 4 indicateurs restent à zéro. À l'étape 6 on les calculera avec
 * lib/trade-metrics.ts et on ajoutera les graphiques Recharts. (La liste des derniers
 * trades, elle, est déjà réelle.)
 */
import Link from "next/link";
import { requireUserId } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { listRecentTradesForUser } from "@/lib/queries/trades";
import { buttonStyles } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { TradesIcon } from "@/components/ui/icons";
import { TradeCard } from "@/components/trades/trade-card";

/** Couleur d'un indicateur : gris quand il n'y a rien à juger (0 trade, 0 $). */
function trendOf(value: number, threshold = 0): "up" | "down" | "neutral" {
  if (value === threshold) return "neutral";
  return value > threshold ? "up" : "down";
}

export default async function DashboardPage() {
  // Sécurité : on récupère l'utilisateur connecté, puis on filtre TOUT par son id.
  const userId = await requireUserId();

  const strategies = await prisma.strategy.findMany({
    where: { userId },
    orderBy: { name: "asc" },
  });

  // TODO étape 6 : remplacer par de vrais calculs (agrégations Prisma).
  const stats = { totalPnl: 0, winRate: 0, tradesCount: 0, avgR: 0 };
  const recentTrades = await listRecentTradesForUser(userId, 5);

  return (
    <div className="space-y-6">
      <PageHeader title="Dashboard" subtitle="Vue d'ensemble de ta performance" />

      {/* Indicateurs clés */}
      <div className="grid grid-cols-2 gap-3">
        <StatCard
          label="P&L total"
          value={`${stats.totalPnl > 0 ? "+" : ""}${stats.totalPnl.toFixed(2)}$`}
          trend={trendOf(stats.totalPnl)}
          sub="Tous comptes"
        />
        <StatCard
          label="Win Rate"
          value={`${stats.winRate}%`}
          trend={stats.tradesCount === 0 ? "neutral" : trendOf(stats.winRate, 50)}
          sub={`${stats.tradesCount} trade${stats.tradesCount > 1 ? "s" : ""}`}
        />
        <StatCard label="Trades" value={String(stats.tradesCount)} sub="Au total" />
        <StatCard label="R moyen" value={stats.avgR.toFixed(1)} sub="Risque / Récompense" />
      </div>

      {/* Stratégies de l'utilisateur */}
      <Card>
        <CardHeader
          title="Stratégies"
          action={
            <Link href="/settings/strategies" className="text-xs font-medium text-neutral-500">
              Gérer
            </Link>
          }
        />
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
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-neutral-900">Derniers trades</h2>
          <Link href="/trades" className="text-xs font-medium text-neutral-500">
            Voir tout
          </Link>
        </div>

        {recentTrades.length === 0 ? (
          <EmptyState
            icon={<TradesIcon className="h-6 w-6" strokeWidth={1.5} />}
            title="Aucun trade pour le moment"
            action={
              <Link href="/trades/new" className={buttonStyles()}>
                Ajouter mon premier trade
              </Link>
            }
          />
        ) : (
          <div className="space-y-3">
            {recentTrades.map((t) => (
              <TradeCard key={t.id} trade={t} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
