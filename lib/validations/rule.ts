/** Schéma Zod d'une règle de trading (création et modification). */
import { z } from "zod";

export const ruleSchema = z.object({
  text: z.string().trim().min(1, "Écris ta règle").max(300, "300 caractères maximum"),
});

export type RuleInput = z.infer<typeof ruleSchema>;
