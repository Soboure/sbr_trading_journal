/**
 * /dashboard — vue d'ensemble de la performance.
 *
 * Server Component : il lit les trades de l'utilisateur avec Prisma, calcule les indicateurs
 * (lib/trade-metrics.ts, lib/trade-breakdowns.ts) puis affiche. Seuls les graphiques, les sessions
 * et les filtres sont des Client Components (interactivité, heure en direct).
 *
 * Règle importante : un trade compte dans les résultats seulement s'il est CLÔTURÉ (il a un profit).
 * Un trade encore ouvert est compté dans "Trades" mais pas dans le P&L ni dans la courbe.
 * La période filtre sur la date d'OUVERTURE des trades.
 */
import Link from "next/link";
import { requireUserId } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { listRecentTradesForUser, listStatTradesForUser } from "@/lib/queries/trades";
import { buildEquityCurve, computeStats } from "@/lib/trade-metrics";
import { parsePeriod, periodStart } from "@/lib/dashboard-filters";
import { formatSigned } from "@/lib/format";
import { buttonStyles } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { ChartIcon, TradesIcon } from "@/components/ui/icons";
import { TradeList } from "@/components/trades/trade-list";
import { DashboardFilters } from "@/components/dashboard/dashboard-filters";
import { EquityChart } from "@/components/dashboard/equity-chart";
import { SessionsWidget } from "@/components/dashboard/sessions-widget";
import { DisciplineSection } from "@/components/dashboard/discipline-section";
import { PerformanceSection } from "@/components/dashboard/performance-section";

type Trend = "up" | "down" | "neutral";

/** Vert si > seuil, rouge si < seuil, gris si égal (ou si la valeur n'existe pas). */
function trendOf(value: number | null, threshold = 0): Trend {
  if (value === null || value === threshold) return "neutral";
  return value > threshold ? "up" : "down";
}

const money = (value: number | null) => (value === null ? "—" : `${formatSigned(value)}$`);

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  // Sécurité : on récupère l'utilisateur connecté, puis on filtre TOUT par son id.
  const userId = await requireUserId();
  const params = await searchParams; // dans Next 16, `searchParams` est une Promise

  // Filtres lus dans l'URL.
  const period = parsePeriod(params.period);
  const requestedAccount = typeof params.account === "string" ? params.account : undefined;
  const since = periodStart(period);

  // Les 4 requêtes sont indépendantes : on les lance TOUTES ensemble (un seul aller-retour vers
  // la base au lieu de deux). Un compte qui n'est pas à l'utilisateur ne renvoie aucun trade,
  // car la requête filtre toujours par `userId`.
  const [accounts, strategies, recentTrades, requestedTrades] = await Promise.all([
    prisma.tradingAccount.findMany({ where: { userId }, select: { id: true, name: true }, orderBy: { name: "asc" } }),
    prisma.strategy.findMany({ where: { userId }, orderBy: { name: "asc" } }),
    listRecentTradesForUser(userId, 5),
    listStatTradesForUser(userId, { accountId: requestedAccount, since }),
  ]);

  // Compte inconnu dans l'URL : on l'ignore et on affiche tous les comptes (rare : cas à part).
  const accountId = accounts.some((a) => a.id === requestedAccount) ? requestedAccount : undefined;
  const trades =
    requestedAccount && !accountId ? await listStatTradesForUser(userId, { since }) : requestedTrades;
  const stats = computeStats(trades);
  const curve = buildEquityCurve(trades);

  return (
    <div className="space-y-8">
      <PageHeader
        title="Dashboard"
        subtitle="Vue d'ensemble de ta performance"
        action={
          // Sur mobile, le bouton "+" de la barre du bas suffit.
          <div className="hidden sm:block">
            <Link href="/trades/new" className={buttonStyles({ size: "sm" })}>
              + Nouveau trade
            </Link>
          </div>
        }
      />

      <DashboardFilters accounts={accounts} accountId={accountId} period={period} />

      {/* Indicateurs clés : le P&L en grand sur mobile, puis 2 colonnes (3 sur tablette et plus) */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
        <div className="col-span-2 md:col-span-1">
          <StatCard
            label="P&L total"
            value={money(stats.totalPnl)}
            trend={trendOf(stats.closedTrades === 0 ? null : stats.totalPnl)}
            sub={`${stats.closedTrades} trade${stats.closedTrades > 1 ? "s" : ""} clôturé${stats.closedTrades > 1 ? "s" : ""}`}
          />
        </div>
        <StatCard
          label="Trades"
          value={String(stats.totalTrades)}
          sub={`${stats.openTrades} ouvert${stats.openTrades > 1 ? "s" : ""}`}
        />
        <StatCard
          label="Win Rate"
          value={stats.winRate === null ? "—" : `${stats.winRate.toFixed(0)}%`}
          trend={trendOf(stats.winRate, 50)}
          sub={`${stats.wins} G · ${stats.losses} P · ${stats.breakEven} BE`}
        />
        <StatCard
          label="Profit Factor"
          value={stats.profitFactor === null ? "—" : Number.isFinite(stats.profitFactor) ? stats.profitFactor.toFixed(2) : "∞"}
          trend={trendOf(stats.profitFactor, 1)}
          sub="Gains ÷ pertes"
        />
        <StatCard
          label="Expectancy"
          value={money(stats.expectancy)}
          trend={trendOf(stats.expectancy)}
          sub="Gain moyen par trade"
        />
        <StatCard
          label="R moyen"
          value={stats.avgR === null ? "—" : `${formatSigned(stats.avgR)}R`}
          trend={trendOf(stats.avgR)}
          sub="Profit ÷ risque"
        />
        <StatCard label="Meilleur trade" value={money(stats.bestTrade)} trend={trendOf(stats.bestTrade)} />
        <StatCard label="Pire trade" value={money(stats.worstTrade)} trend={trendOf(stats.worstTrade)} />
        <StatCard
          label="Plan respecté"
          value={stats.planRespectRate === null ? "—" : `${stats.planRespectRate.toFixed(0)}%`}
          trend={stats.planRespectRate === null ? "neutral" : stats.planRespectRate >= 80 ? "up" : "down"}
          sub="Discipline sur tous les trades"
        />
      </div>

      {/* Courbe d'equity (2/3) + sessions de marché (1/3) sur très grand écran */}
      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title="Courbe d'equity" />
          {curve.length > 1 ? (
            <EquityChart points={curve} />
          ) : (
            <EmptyState
              icon={<ChartIcon className="h-6 w-6" strokeWidth={1.5} />}
              title="Pas encore de courbe"
              description={
                stats.openTrades > 0
                  ? "Tes trades sont encore ouverts. La courbe se construit à partir des trades clôturés : modifie un trade, active « Trade clôturé » et renseigne le gain ou la perte."
                  : "Ajoute et clôture un trade (avec son gain ou sa perte) pour voir ta courbe."
              }
            />
          )}
        </Card>

        <SessionsWidget />
      </div>

      {/* Où je gagne, où je perds : P&L par stratégie, session, paire et timeframe */}
      <PerformanceSection trades={trades} />

      {/* Effet du respect du plan et des émotions sur les résultats */}
      <DisciplineSection trades={trades} />

      {/* Derniers trades (2/3) + stratégies (1/3) */}
      <div className="grid gap-8 xl:grid-cols-3">
        <section className="space-y-3 xl:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-neutral-900">Derniers trades</h2>
            <Link href="/trades" className="text-xs font-medium text-neutral-500 hover:text-neutral-900">
              Voir tout
            </Link>
          </div>

          {recentTrades.length === 0 ? (
            <EmptyState
              icon={<TradesIcon className="h-6 w-6" strokeWidth={1.5} />}
              title="Aucun trade pour le moment"
              description="Ajoute ton premier trade pour alimenter ton dashboard"
              action={
                <Link href="/trades/new" className={buttonStyles()}>
                  Ajouter mon premier trade
                </Link>
              }
            />
          ) : (
            <TradeList trades={recentTrades} compact />
          )}
        </section>

        <section>
          <Card>
            <CardHeader
              title="Stratégies"
              action={
                <Link href="/settings/strategies" className="text-xs font-medium text-neutral-500 hover:text-neutral-900">
                  Gérer
                </Link>
              }
            />
            <div className="flex flex-wrap gap-2">
              {strategies.length === 0 ? (
                <p className="text-sm text-neutral-400">Aucune stratégie</p>
              ) : (
                strategies.map((s) => (
                  <span key={s.id} className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-medium text-neutral-700">
                    {s.name}
                  </span>
                ))
              )}
            </div>
          </Card>
        </section>
      </div>
    </div>
  );
}
