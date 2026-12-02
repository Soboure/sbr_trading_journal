/** Petits utilitaires pour les formulaires (React Hook Form). */

/**
 * Pour `register("champ", { setValueAs: optionalNumber })` :
 * un champ numérique laissé vide devient `undefined` (et non NaN ou 0).
 */
export function optionalNumber(value: unknown): number | undefined {
  if (value === "" || value === null || value === undefined) return undefined;
  const n = Number(value);
  return Number.isNaN(n) ? undefined : n;
}
