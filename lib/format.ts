/** Fonctions d'affichage (dates, nombres) en français. */

export function formatDateTime(value: Date | string): string {
  return new Date(value).toLocaleString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** 12.5 → "+12.50" · -3 → "-3.00" · 0 → "0.00" */
export function formatSigned(value: number, digits = 2): string {
  return `${value > 0 ? "+" : ""}${value.toFixed(digits)}`;
}

/** Pips : au plus 1 décimale, sans zéros inutiles. 35 → "+35", -22.456 → "-22.5" */
export function formatPips(value: number): string {
  return `${value > 0 ? "+" : ""}${Number(value.toFixed(1))}`;
}
