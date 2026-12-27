/**
 * Règles des captures d'écran (taille, types) — utilisables côté navigateur ET serveur.
 *
 * Deux niveaux de contrôle :
 *  - `checkScreenshotFile` : vérification rapide (taille + type annoncé), faite dans le
 *    navigateur pour prévenir l'utilisateur tout de suite ;
 *  - `detectImageType` : vérification SERVEUR du contenu réel (les premiers octets du
 *    fichier). Le type annoncé par le navigateur peut être falsifié, pas le contenu.
 */

export const MAX_SCREENSHOT_BYTES = 4 * 1024 * 1024; // 4 Mo (Vercel limite les requêtes à 4,5 Mo)

export const ALLOWED_SCREENSHOT_TYPES = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
} as const;

export type ScreenshotExt = (typeof ALLOWED_SCREENSHOT_TYPES)[keyof typeof ALLOWED_SCREENSHOT_TYPES];

/** Valeur de l'attribut `accept` du champ fichier. */
export const SCREENSHOT_ACCEPT = Object.keys(ALLOWED_SCREENSHOT_TYPES).join(",");

/** Taille maximale de l'image CHOISIE : elle est allégée dans le navigateur avant l'envoi (lib/compress-image.ts). */
export const MAX_PICKED_BYTES = 20 * 1024 * 1024;

/** Renvoie un message d'erreur, ou `null` si le fichier est acceptable. */
export function checkScreenshotFile(
  file: { size: number; type: string },
  maxBytes: number = MAX_SCREENSHOT_BYTES,
): string | null {
  if (file.size === 0) return "Le fichier est vide.";
  if (file.size > maxBytes) return `L'image dépasse ${maxBytes / 1024 / 1024} Mo.`;
  if (!(file.type in ALLOWED_SCREENSHOT_TYPES)) return "Format accepté : PNG, JPEG ou WebP.";
  return null;
}

/** Identifie le vrai format d'une image grâce à ses premiers octets ("signature"). */
export function detectImageType(bytes: Uint8Array): ScreenshotExt | null {
  const startsWith = (sig: number[], offset = 0) => sig.every((b, i) => bytes[offset + i] === b);

  if (startsWith([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "png";
  if (startsWith([0xff, 0xd8, 0xff])) return "jpg";
  // WebP : "RIFF" + 4 octets de taille + "WEBP"
  if (startsWith([0x52, 0x49, 0x46, 0x46]) && startsWith([0x57, 0x45, 0x42, 0x50], 8)) return "webp";
  return null;
}
