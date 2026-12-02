/**
 * Conversions de dates pour les champs <input type="datetime-local">.
 *
 * Ce champ travaille avec un texte "2026-12-01T10:30" SANS fuseau horaire.
 * Le serveur, lui, doit recevoir un instant précis : on convertit donc en ISO (UTC)
 * dans le navigateur (qui connaît le fuseau de l'utilisateur) avant l'envoi.
 */

const pad = (n: number) => String(n).padStart(2, "0");

/** Date (ou texte ISO) → "YYYY-MM-DDTHH:mm" à l'heure LOCALE, pour un champ datetime-local. */
export function toLocalInput(value: Date | string): string {
  const d = new Date(value);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** Texte datetime-local (heure locale) → texte ISO UTC ("2026-12-01T09:30:00.000Z"). */
export function localInputToIso(value: string): string {
  return new Date(value).toISOString();
}
