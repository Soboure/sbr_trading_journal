/** Schémas Zod partagés. */
import { z } from "zod";

/** Identifiant d'un enregistrement (cuid). Une Server Action reçoit des données
 *  arbitraires du navigateur : on vérifie donc même un simple `id`. */
export const idSchema = z.string().min(1).max(64);
