/**
 * Champs CALCULÉS d'un trade : on ne les saisit jamais, on les déduit des données.
 * Fonctions pures (sans base de données) : faciles à tester et à réutiliser.
 * Les agrégations (win rate, profit factor, expectancy…) arriveront à l'étape 6.
 */

export type TradeResult = "WIN" | "LOSS" | "BE";

/** Résultat d'un trade : WIN si profit > 0, LOSS si < 0, BE si = 0. null = trade ouvert. */
export function getTradeResult(profit: number | null): TradeResult | null {
  if (profit === null) return null;
  if (profit > 0) return "WIN";
  if (profit < 0) return "LOSS";
  return "BE";
}

/** R multiple = profit / risque en $. Ex. +100$ pour 50$ risqués → 2R. */
export function getRMultiple(profit: number | null, riskAmount: number): number | null {
  if (profit === null || riskAmount <= 0) return null;
  return profit / riskAmount;
}

/** Ratio risque/récompense prévu : distance jusqu'au TP ÷ distance jusqu'au SL. */
export function computeRiskReward(
  entryPrice: number,
  stopLoss: number | null | undefined,
  takeProfit: number | null | undefined,
): number | null {
  if (stopLoss == null || takeProfit == null) return null;
  const risk = Math.abs(entryPrice - stopLoss);
  if (risk === 0) return null;
  return Math.round((Math.abs(takeProfit - entryPrice) / risk) * 100) / 100;
}

/* ───────────────────────── Statistiques du dashboard ───────────────────────── */

/** Les seules données d'un trade dont les statistiques ont besoin. */
export type StatTrade = {
  id: string;
  pair: string;
  /** null = trade encore ouvert (pas de résultat). */
  profit: number | null;
  riskAmount: number;
  openedAt: Date;
  closedAt: Date | null;
  planRespected: boolean;
};

export type TradeStats = {
  totalTrades: number;
  openTrades: number;
  closedTrades: number;
  /** Somme des gains et pertes ($). 0 s'il n'y a aucun trade clôturé. */
  totalPnl: number;
  wins: number;
  losses: number;
  breakEven: number;
  /** En %. Les break-even comptent comme "non gagnants". null = aucun trade clôturé. */
  winRate: number | null;
  /** Gains totaux ÷ pertes totales. Infinity = des gains et aucune perte. null = rien à calculer. */
  profitFactor: number | null;
  /** Gain moyen par trade clôturé ($) : winRate × gain moyen − taux de perte × perte moyenne. */
  expectancy: number | null;
  /** Moyenne des R multiples des trades clôturés. */
  avgR: number | null;
  bestTrade: number | null;
  worstTrade: number | null;
  /** % de trades (ouverts et clôturés) où le plan a été respecté. */
  planRespectRate: number | null;
};

/** Calcule tous les indicateurs du dashboard à partir d'une liste de trades. */
export function computeStats(trades: StatTrade[]): TradeStats {
  const closed = trades.filter((t): t is StatTrade & { profit: number } => t.profit !== null);

  const profits = closed.map((t) => t.profit);
  const grossProfit = profits.filter((p) => p > 0).reduce((a, b) => a + b, 0);
  const grossLoss = Math.abs(profits.filter((p) => p < 0).reduce((a, b) => a + b, 0));
  const totalPnl = profits.reduce((a, b) => a + b, 0);

  const wins = profits.filter((p) => p > 0).length;
  const losses = profits.filter((p) => p < 0).length;

  const rMultiples = closed
    .map((t) => getRMultiple(t.profit, t.riskAmount))
    .filter((r): r is number => r !== null);

  let profitFactor: number | null = null;
  if (closed.length > 0) {
    if (grossLoss > 0) profitFactor = grossProfit / grossLoss;
    else if (grossProfit > 0) profitFactor = Infinity;
  }

  return {
    totalTrades: trades.length,
    openTrades: trades.length - closed.length,
    closedTrades: closed.length,
    totalPnl,
    wins,
    losses,
    breakEven: closed.length - wins - losses,
    winRate: closed.length > 0 ? (wins / closed.length) * 100 : null,
    profitFactor,
    expectancy: closed.length > 0 ? totalPnl / closed.length : null,
    avgR: rMultiples.length > 0 ? rMultiples.reduce((a, b) => a + b, 0) / rMultiples.length : null,
    bestTrade: closed.length > 0 ? Math.max(...profits) : null,
    worstTrade: closed.length > 0 ? Math.min(...profits) : null,
    planRespectRate:
      trades.length > 0 ? (trades.filter((t) => t.planRespected).length / trades.length) * 100 : null,
  };
}

/** Un point de la courbe d'equity (données simples, sérialisables vers le navigateur). */
export type EquityPoint = {
  /** Numéro du trade clôturé (0 = point de départ). */
  n: number;
  /** P&L cumulé ($) après ce trade. */
  equity: number;
  profit: number | null;
  pair: string | null;
  /** Date de clôture au format ISO. */
  date: string | null;
};

/** Courbe d'equity : P&L cumulé trade après trade, dans l'ordre de clôture. */
export function buildEquityCurve(trades: StatTrade[]): EquityPoint[] {
  const closed = trades
    .filter((t): t is StatTrade & { profit: number } => t.profit !== null)
    .sort(
      (a, b) =>
        (a.closedAt ?? a.openedAt).getTime() - (b.closedAt ?? b.openedAt).getTime(),
    );

  let equity = 0;
  const points: EquityPoint[] = [{ n: 0, equity: 0, profit: null, pair: null, date: null }];
  closed.forEach((t, i) => {
    equity += t.profit;
    points.push({
      n: i + 1,
      // Arrondi : évite les artefacts du type 0.1 + 0.2 = 0.30000000000000004
      equity: Math.round(equity * 100) / 100,
      profit: t.profit,
      pair: t.pair,
      date: (t.closedAt ?? t.openedAt).toISOString(),
    });
  });
  return points;
}
