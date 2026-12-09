/**
 * Lectures de trades — SERVEUR uniquement.
 *
 * Un trade n'a pas de `userId` : il appartient à un compte (TradingAccount), qui
 * appartient à un utilisateur. Le filtre `tradingAccount: { userId }` est donc ce qui
 * garantit qu'on ne lit JAMAIS le trade de quelqu'un d'autre. Toute lecture de trades
 * doit passer par ces fonctions.
 */
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { periodStart } from "@/lib/dashboard-filters";
import { TRADES_PAGE_SIZE, type TradeFilters } from "@/lib/trade-filters";
import type { AnalyticsTrade } from "@/lib/trade-breakdowns";

/** Un trade complet (avec nom du compte et de la stratégie) — ou null s'il n'est pas à l'utilisateur. */
export function getTradeForUser(userId: string, tradeId: string) {
  return prisma.trade.findFirst({
    where: { id: tradeId, tradingAccount: { userId } },
    include: {
      tradingAccount: { select: { name: true, currency: true } },
      strategy: { select: { name: true } },
    },
  });
}

/** Les colonnes dont une ligne de liste (carte ou tableau) a besoin. */
const tradePreviewSelect = {
  id: true,
  pair: true,
  direction: true,
  profit: true,
  resultPips: true,
  emotion: true,
  openedAt: true,
  closeType: true,
  planRespected: true,
} as const satisfies Prisma.TradeSelect;

/** Les derniers trades de l'utilisateur, du plus récent au plus ancien. */
export function listRecentTradesForUser(userId: string, take: number) {
  return prisma.trade.findMany({
    where: { tradingAccount: { userId } },
    orderBy: { openedAt: "desc" },
    take,
    select: tradePreviewSelect,
  });
}

/**
 * Traduit les filtres de l'URL en condition Prisma.
 * `tradingAccount: { userId }` est TOUJOURS présent : c'est lui qui garantit qu'on ne voit
 * jamais les trades d'un autre, quels que soient les paramètres envoyés.
 * La période filtre sur la date d'ouverture.
 */
export function buildTradeWhere(userId: string, filters: TradeFilters, ignoreTab = false): Prisma.TradeWhereInput {
  const since = periodStart(filters.period);

  return {
    tradingAccount: { userId, ...(filters.accountId ? { id: filters.accountId } : {}) },
    ...(!ignoreTab && filters.tab === "open" ? { closedAt: null } : {}),
    ...(filters.pair ? { pair: filters.pair } : {}),
    ...(filters.strategy === "none"
      ? { strategyId: null }
      : filters.strategy
        ? { strategyId: filters.strategy }
        : {}),
    ...(filters.session ? { session: filters.session } : {}),
    ...(filters.timeframe ? { timeframe: filters.timeframe } : {}),
    ...(filters.direction ? { direction: filters.direction } : {}),
    ...(filters.emotion ? { emotion: filters.emotion } : {}),
    ...(filters.plan ? { planRespected: filters.plan === "yes" } : {}),
    ...(since ? { openedAt: { gte: since } } : {}),
  };
}

/** Une page de trades (20 par page) selon les filtres, avec le total pour la pagination. */
export async function listTradesPage(userId: string, filters: TradeFilters) {
  const where = buildTradeWhere(userId, filters);

  const total = await prisma.trade.count({ where });
  const pageCount = Math.max(1, Math.ceil(total / TRADES_PAGE_SIZE));
  const page = Math.min(filters.page, pageCount); // une page trop grande retombe sur la dernière

  const trades = await prisma.trade.findMany({
    where,
    // L'identifiant départage les trades ouverts à la même minute : l'ordre reste stable d'une page à l'autre.
    orderBy: [{ openedAt: "desc" }, { id: "desc" }],
    skip: (page - 1) * TRADES_PAGE_SIZE,
    take: TRADES_PAGE_SIZE,
    select: tradePreviewSelect,
  });

  return { trades, total, page, pageCount };
}

/** Nombre de trades de chaque onglet, avec les autres filtres appliqués. */
export async function countTradeTabs(userId: string, filters: TradeFilters) {
  const [all, open] = await Promise.all([
    prisma.trade.count({ where: buildTradeWhere(userId, filters, true) }),
    prisma.trade.count({ where: { ...buildTradeWhere(userId, filters, true), closedAt: null } }),
  ]);
  return { all, open };
}

/** Les paires déjà utilisées par l'utilisateur (pour la liste déroulante du filtre). */
export async function listPairsForUser(userId: string) {
  const rows = await prisma.trade.findMany({
    where: { tradingAccount: { userId } },
    distinct: ["pair"],
    select: { pair: true },
    orderBy: { pair: "asc" },
  });
  return rows.map((r) => r.pair);
}

/**
 * Les trades qui alimentent les statistiques, la courbe d'equity et les graphiques du dashboard.
 * On ne lit que les colonnes nécessaires. `accountId` et `since` sont optionnels ;
 * `tradingAccount: { userId, id }` garantit qu'un compte qui n'est pas à l'utilisateur ne renvoie rien.
 */
export async function listStatTradesForUser(
  userId: string,
  filter: { accountId?: string; since?: Date } = {},
): Promise<AnalyticsTrade[]> {
  const rows = await prisma.trade.findMany({
    where: {
      tradingAccount: { userId, ...(filter.accountId ? { id: filter.accountId } : {}) },
      ...(filter.since ? { openedAt: { gte: filter.since } } : {}),
    },
    orderBy: { openedAt: "asc" },
    select: {
      id: true,
      pair: true,
      profit: true,
      riskAmount: true,
      openedAt: true,
      closedAt: true,
      planRespected: true,
      session: true,
      timeframe: true,
      emotion: true,
      strategy: { select: { name: true } },
    },
  });

  // On aplatit la relation : `strategy.name` devient `strategyName`.
  return rows.map(({ strategy, ...trade }) => ({ ...trade, strategyName: strategy?.name ?? null }));
}
