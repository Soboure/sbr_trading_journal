/** Schéma Zod d'une stratégie (création et renommage). */
import { z } from "zod";

export const strategySchema = z.object({
  name: z.string().trim().min(1, "Nom requis").max(30, "30 caractères maximum"),
});

export type StrategyInput = z.infer<typeof strategySchema>;
