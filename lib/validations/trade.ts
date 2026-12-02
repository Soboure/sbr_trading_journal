/**
 * Schéma Zod d'un trade — le MÊME schéma sert au formulaire (navigateur) et aux
 * Server Actions (serveur). Les dates y sont des textes ("2026-12-01T10:30" côté
 * formulaire, ISO côté serveur) : le serveur les convertit en `Date` après validation.
 */
import { z } from "zod";
import { CLOSE_TYPES, DIRECTIONS, EMOTIONS, SESSIONS, TIMEFRAMES } from "@/lib/trade-options";

const NUMBER_ERROR = "Nombre invalide";

const dateString = z
  .string({ error: "Date requise" })
  .refine((v) => !Number.isNaN(new Date(v).getTime()), "Date invalide");

const optionalNumber = z.number({ error: NUMBER_ERROR }).optional();

/** "eurusd" → "EURUSD", mais "Volatility 25 Index" reste tel quel (nom avec espaces). */
function normalizePair(value: string): string {
  return /\s/.test(value) ? value : value.toUpperCase();
}

export const tradeSchema = z
  .object({
    // ── Setup ──
    tradingAccountId: z.string().min(1, "Choisis un compte"),
    strategyId: z.string().optional(), // "" = aucune stratégie
    pair: z.string().trim().min(2, "Paire requise").max(40, "40 caractères maximum").overwrite(normalizePair),
    direction: z.enum(DIRECTIONS, { error: "Direction invalide" }),
    timeframe: z.enum(TIMEFRAMES, { error: "Timeframe invalide" }),
    session: z.enum(SESSIONS, { error: "Session invalide" }),
    openedAt: dateString,

    // ── Exécution ──
    entryPrice: z.number({ error: NUMBER_ERROR }).positive("Le prix doit être > 0"),
    stopLoss: z.number({ error: NUMBER_ERROR }).positive("Le prix doit être > 0").optional(),
    takeProfit: z.number({ error: NUMBER_ERROR }).positive("Le prix doit être > 0").optional(),
    lotSize: z.number({ error: NUMBER_ERROR }).positive("Le lot doit être > 0"),
    riskAmount: z.number({ error: NUMBER_ERROR }).positive("Le risque doit être > 0"),
    riskPercent: z.number({ error: NUMBER_ERROR }).min(0, "Min 0 %").max(100, "Max 100 %").optional(),
    riskReward: z.number({ error: NUMBER_ERROR }).min(0, "Doit être ≥ 0").optional(),

    // ── Résultat (renseigné uniquement si le trade est clôturé) ──
    closedAt: dateString.optional(),
    resultPips: optionalNumber,
    profit: optionalNumber, // en $, peut être négatif
    closeType: z.enum(CLOSE_TYPES, { error: "Type de clôture invalide" }).optional(),

    // ── Psychologie ──
    emotion: z.enum(EMOTIONS, { error: "Émotion invalide" }),
    planRespected: z.boolean(),

    // ── Notes ──
    entryReason: z.string().trim().max(2000, "2000 caractères maximum").optional(),
    postTradeNote: z.string().trim().max(2000, "2000 caractères maximum").optional(),
  })
  .superRefine((trade, ctx) => {
    // Un trade clôturé doit avoir un profit et un type de clôture, et finir après son ouverture.
    if (trade.closedAt === undefined) return;

    if (trade.profit === undefined) {
      ctx.addIssue({ code: "custom", path: ["profit"], message: "Profit requis pour un trade clôturé" });
    }
    if (trade.closeType === undefined) {
      ctx.addIssue({ code: "custom", path: ["closeType"], message: "Choisis un type de clôture" });
    }
    if (new Date(trade.closedAt).getTime() < new Date(trade.openedAt).getTime()) {
      ctx.addIssue({
        code: "custom",
        path: ["closedAt"],
        message: "La clôture doit être après l'ouverture",
      });
    }
  });

export type TradeInput = z.infer<typeof tradeSchema>;
