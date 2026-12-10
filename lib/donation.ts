/**
 * Lien de don (paiement SaaSPay) — SERVEUR uniquement.
 *
 * Le propriétaire du site crée un "lien de paiement" dans son tableau de bord SaaSPay et colle son
 * adresse dans la variable d'environnement DONATION_URL. Le paiement se fait entièrement sur la
 * page sécurisée de SaaSPay : notre site ne voit ni ne stocke aucune donnée de paiement.
 *
 * On n'accepte que les adresses https:// valides : une valeur mal saisie (ou du type "javascript:…")
 * est ignorée au lieu de créer un bouton cassé ou dangereux.
 */
export function getDonationUrl(): string | null {
  const raw = process.env.DONATION_URL?.trim();
  if (!raw) return null;

  try {
    const url = new URL(raw);
    return url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}
