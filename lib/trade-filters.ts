/**
 * Filtres de la liste des trades (/trades), pilotés par l'URL :
 * /trades?tab=open&pair=EURUSD&session=LONDON&page=2
 * Un filtre = un paramètre d'URL → la page reste un Server Component, et on peut mettre une vue en favori.
 *
 * Fonctions pures (aucun accès à la base) : `parseTradeFilters` lit l'URL en rejetant toute valeur invalide,
 * `buildTradesHref` fait l'inverse. Les requêtes Prisma sont dans lib/queries/trades.ts.
 */
import { DEFAULT_PERIOD, parsePeriod, type Period } from "@/lib/dashboard-filters";
import {
  DIRECTIONS,
  EMOTIONS,
  SESSIONS,
  TIMEFRAMES,
  type Direction,
  type Emotion,
  type Session,
  type Timeframe,
} from "@/lib/trade-options";

export const TRADES_PAGE_SIZE = 20;

export type TradeTab = "all" | "open";
export type PlanFilter = "yes" | "no";

export type TradeFilters = {
  /** "open" = uniquement les trades sans date de clôture. */
  tab: TradeTab;
  accountId?: string;
  pair?: string;
  /** Identifiant d'une stratégie, ou "none" pour les trades sans stratégie. */
  strategy?: string;
  session?: Session;
  timeframe?: Timeframe;
  direction?: Direction;
  emotion?: Emotion;
  plan?: PlanFilter;
  period: Period;
  page: number;
};

type SearchParams = Record<string, string | string[] | undefined>;

/** Première valeur non vide d'un paramètre (l'URL peut en contenir plusieurs). */
function readParam(params: SearchParams, key: string): string | undefined {
  const raw = params[key];
  const value = (Array.isArray(raw) ? raw[0] : raw)?.trim();
  return value ? value : undefined;
}

/** Garde la valeur seulement si elle fait partie de la liste autorisée. */
function oneOf<T extends string>(value: string | undefined, allowed: readonly T[]): T | undefined {
  return allowed.find((candidate) => candidate === value);
}

export function emptyTradeFilters(tab: TradeTab = "all"): TradeFilters {
  return { tab, period: DEFAULT_PERIOD, page: 1 };
}

/** Lit les filtres dans l'URL. Toute valeur inconnue est ignorée (jamais d'erreur, jamais d'injection). */
export function parseTradeFilters(params: SearchParams): TradeFilters {
  const page = Number.parseInt(readParam(params, "page") ?? "1", 10);

  return {
    tab: readParam(params, "tab") === "open" ? "open" : "all",
    accountId: readParam(params, "account")?.slice(0, 64),
    pair: readParam(params, "pair")?.slice(0, 40),
    strategy: readParam(params, "strategy")?.slice(0, 64),
    session: oneOf(readParam(params, "session"), SESSIONS),
    timeframe: oneOf(readParam(params, "timeframe"), TIMEFRAMES),
    direction: oneOf(readParam(params, "direction"), DIRECTIONS),
    emotion: oneOf(readParam(params, "emotion"), EMOTIONS),
    plan: oneOf(readParam(params, "plan"), ["yes", "no"] as const),
    period: parsePeriod(readParam(params, "period")),
    page: Number.isFinite(page) && page >= 1 ? Math.min(page, 100_000) : 1,
  };
}

/** Nombre de filtres actifs (l'onglet et la page ne comptent pas). */
export function countActiveFilters(filters: TradeFilters): number {
  const values = [
    filters.accountId,
    filters.pair,
    filters.strategy,
    filters.session,
    filters.timeframe,
    filters.direction,
    filters.emotion,
    filters.plan,
    filters.period !== DEFAULT_PERIOD ? filters.period : undefined,
  ];
  return values.filter((v) => v !== undefined).length;
}

/** Construit l'URL de /trades. `overrides` modifie quelques filtres ; les valeurs par défaut sont omises. */
export function buildTradesHref(filters: TradeFilters, overrides: Partial<TradeFilters> = {}): string {
  const f = { ...filters, ...overrides };
  const params = new URLSearchParams();

  if (f.tab !== "all") params.set("tab", f.tab);
  if (f.accountId) params.set("account", f.accountId);
  if (f.pair) params.set("pair", f.pair);
  if (f.strategy) params.set("strategy", f.strategy);
  if (f.session) params.set("session", f.session);
  if (f.timeframe) params.set("timeframe", f.timeframe);
  if (f.direction) params.set("direction", f.direction);
  if (f.emotion) params.set("emotion", f.emotion);
  if (f.plan) params.set("plan", f.plan);
  if (f.period !== DEFAULT_PERIOD) params.set("period", f.period);
  if (f.page > 1) params.set("page", String(f.page));

  const qs = params.toString();
  return qs ? `/trades?${qs}` : "/trades";
}
