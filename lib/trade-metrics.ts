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
