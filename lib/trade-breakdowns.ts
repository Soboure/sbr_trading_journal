/**
 * Statistiques "par catégorie" du dashboard : P&L par stratégie, session, paire, timeframe,
 * émotion, et comparaison plan respecté / non respecté.
 *
 * Fonctions pures (pas de base de données) : on leur donne des trades, elles rendent des tableaux
 * prêts à être affichés dans un graphique. Règle commune : seuls les trades CLÔTURÉS (avec un profit)
 * comptent dans les P&L ; les trades ouverts n'ont pas encore de résultat.
 */
import type { StatTrade } from "@/lib/trade-metrics";
import {
  EMOTIONS,
  EMOTION_LABELS,
  SESSIONS,
  SESSION_LABELS,
  TIMEFRAMES,
  type Emotion,
  type Session,
  type Timeframe,
} from "@/lib/trade-options";

/** Un trade avec toutes les dimensions d'analyse. */
export type AnalyticsTrade = StatTrade & {
  session: Session;
  timeframe: Timeframe;
  emotion: Emotion;
  strategyName: string | null;
};

/** Les chiffres d'un groupe de trades (une stratégie, une session, une émotion…). */
export type GroupStat = {
  key: string;
  label: string;
  /** Trades du groupe, ouverts compris. */
  totalTrades: number;
  closedTrades: number;
  /** Somme des gains et pertes ($) des trades clôturés. */
  pnl: number;
  wins: number;
  /** En %. null = aucun trade clôturé dans le groupe. */
  winRate: number | null;
  /** Gain moyen par trade clôturé ($). null = aucun trade clôturé. */
  avgPnl: number | null;
};

const round2 = (n: number) => Math.round(n * 100) / 100;

/** Calcule les chiffres d'un groupe à partir de ses trades. */
function summarize(key: string, label: string, trades: AnalyticsTrade[]): GroupStat {
  const profits = trades.map((t) => t.profit).filter((p): p is number => p !== null);
  const pnl = profits.reduce((a, b) => a + b, 0);
  const wins = profits.filter((p) => p > 0).length;

  return {
    key,
    label,
    totalTrades: trades.length,
    closedTrades: profits.length,
    pnl: round2(pnl),
    wins,
    winRate: profits.length > 0 ? (wins / profits.length) * 100 : null,
    avgPnl: profits.length > 0 ? round2(pnl / profits.length) : null,
  };
}

/** Range les trades par clé. `keys` impose l'ordre (et inclut les catégories vides) ; sinon l'ordre d'apparition. */
function groupTrades(
  trades: AnalyticsTrade[],
  keyOf: (t: AnalyticsTrade) => string,
  labelOf: (key: string) => string,
  keys?: readonly string[],
): GroupStat[] {
  const groups = new Map<string, AnalyticsTrade[]>();
  keys?.forEach((k) => groups.set(k, []));
  for (const t of trades) {
    const k = keyOf(t);
    groups.set(k, [...(groups.get(k) ?? []), t]);
  }
  return [...groups.entries()].map(([k, list]) => summarize(k, labelOf(k), list));
}

/** Pour un graphique de P&L : uniquement les groupes qui ont au moins un trade clôturé. */
const withResults = (groups: GroupStat[]) => groups.filter((g) => g.closedTrades > 0);

const NO_STRATEGY = "__none__";

/** Un trade sans stratégie ET un trade rattaché à la stratégie par défaut "AUCUNE" sont la même chose : on les regroupe. */
const strategyKey = (t: AnalyticsTrade) =>
  t.strategyName && t.strategyName.trim().toUpperCase() !== "AUCUNE" ? t.strategyName : NO_STRATEGY;

export function pnlByStrategy(trades: AnalyticsTrade[]): GroupStat[] {
  return withResults(
    groupTrades(trades, strategyKey, (k) => (k === NO_STRATEGY ? "Sans stratégie" : k)),
  ).sort((a, b) => b.pnl - a.pnl);
}

export function pnlBySession(trades: AnalyticsTrade[]): GroupStat[] {
  return withResults(groupTrades(trades, (t) => t.session, (k) => SESSION_LABELS[k as Session], SESSIONS));
}

export function pnlByTimeframe(trades: AnalyticsTrade[]): GroupStat[] {
  return withResults(groupTrades(trades, (t) => t.timeframe, (k) => k, TIMEFRAMES));
}

/**
 * P&L par paire : les `limit` paires les plus tradées (pour garder un graphique lisible),
 * triées par P&L. `hiddenCount` = nombre de paires non affichées.
 */
export function pnlByPair(trades: AnalyticsTrade[], limit = 8): { data: GroupStat[]; hiddenCount: number } {
  const all = withResults(groupTrades(trades, (t) => t.pair, (k) => k));
  const mostTraded = [...all].sort((a, b) => b.closedTrades - a.closedTrades).slice(0, limit);
  return { data: mostTraded.sort((a, b) => b.pnl - a.pnl), hiddenCount: all.length - mostTraded.length };
}

export function pnlByEmotion(trades: AnalyticsTrade[]): GroupStat[] {
  return withResults(groupTrades(trades, (t) => t.emotion, (k) => EMOTION_LABELS[k as Emotion], EMOTIONS));
}

export type EmotionShare = { emotion: Emotion; label: string; count: number; percent: number };

/** Répartition des émotions sur TOUS les trades (ouverts compris : l'émotion est notée dès l'entrée). */
export function emotionDistribution(trades: AnalyticsTrade[]): EmotionShare[] {
  if (trades.length === 0) return [];
  return EMOTIONS.map((emotion) => {
    const count = trades.filter((t) => t.emotion === emotion).length;
    return { emotion, label: EMOTION_LABELS[emotion], count, percent: (count / trades.length) * 100 };
  }).filter((e) => e.count > 0);
}

/** Performance quand le plan est respecté, contre quand il ne l'est pas. */
export function planDiscipline(trades: AnalyticsTrade[]): { respected: GroupStat; notRespected: GroupStat } {
  return {
    respected: summarize("yes", "Plan respecté", trades.filter((t) => t.planRespected)),
    notRespected: summarize("no", "Plan non respecté", trades.filter((t) => !t.planRespected)),
  };
}
