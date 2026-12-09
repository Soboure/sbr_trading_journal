/**
 * Filtres du dashboard (période + compte), pilotés par l'URL :
 * /dashboard?account=<id>&period=30d
 * Avantage : un filtre = un lien. On peut le mettre en favori, et la page reste un Server Component.
 */

export const PERIODS = [
  { value: "7d", label: "7 j", days: 7 },
  { value: "30d", label: "30 j", days: 30 },
  { value: "90d", label: "90 j", days: 90 },
  { value: "all", label: "Tout", days: null },
] as const;

export type Period = (typeof PERIODS)[number]["value"];

export const DEFAULT_PERIOD: Period = "all";

/** Lit la période de l'URL ; toute valeur inconnue retombe sur la valeur par défaut. */
export function parsePeriod(value: unknown): Period {
  return PERIODS.find((p) => p.value === value)?.value ?? DEFAULT_PERIOD;
}

/** Début de la période (les trades ouverts avant cette date sont ignorés). undefined = pas de limite. */
export function periodStart(period: Period, now: Date = new Date()): Date | undefined {
  const days = PERIODS.find((p) => p.value === period)?.days;
  if (!days) return undefined;
  return new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
}

/** Construit l'URL du dashboard en omettant les valeurs par défaut. */
export function buildDashboardHref(accountId: string | undefined, period: Period): string {
  const params = new URLSearchParams();
  if (accountId) params.set("account", accountId);
  if (period !== DEFAULT_PERIOD) params.set("period", period);
  const qs = params.toString();
  return qs ? `/dashboard?${qs}` : "/dashboard";
}
