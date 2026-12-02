/**
 * Schéma Zod d'un compte de trading (formulaire + Server Actions).
 * `initialBalance` est un vrai nombre : le formulaire utilise `valueAsNumber`.
 */
import { z } from "zod";
import { ACCOUNT_TYPES } from "@/lib/trade-options";

export const accountSchema = z.object({
  name: z.string().trim().min(2, "Nom trop court").max(40, "40 caractères maximum"),
  broker: z.string().trim().min(2, "Broker requis").max(40, "40 caractères maximum"),
  type: z.enum(ACCOUNT_TYPES, { error: "Type de compte invalide" }),
  currency: z.string().trim().toUpperCase().length(3, "Devise sur 3 lettres (ex. USD)"),
  initialBalance: z
    .number({ error: "Solde invalide" })
    .min(0, "Le solde ne peut pas être négatif")
    .max(1_000_000_000, "Solde trop élevé"),
});

export type AccountInput = z.infer<typeof accountSchema>;
