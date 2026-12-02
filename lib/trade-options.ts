/**
 * Listes de valeurs et libellés français des champs d'un trade.
 *
 * Source unique utilisée par les formulaires, les badges et les filtres.
 * Les types viennent de Prisma (`import type` = effacé à la compilation, donc
 * sans danger dans un Client Component). Les `Record<Type, string>` obligent
 * TypeScript à signaler une erreur si l'enum du schéma Prisma change et qu'on
 * oublie de mettre à jour ce fichier.
 */
import type {
  AccountType,
  CloseType,
  Direction,
  Emotion,
  Session,
  Timeframe,
} from "@prisma/client";

export type { AccountType, CloseType, Direction, Emotion, Session, Timeframe };

/* Les listes ci-dessous sont des "tuples" (`as const`) : Zod en a besoin pour `z.enum()`.
   `satisfies` fait refuser à TypeScript toute valeur absente de l'enum Prisma. */
export const DIRECTIONS = ["BUY", "SELL"] as const satisfies readonly Direction[];

export const TIMEFRAMES = ["M5", "M15", "H1", "H4"] as const satisfies readonly Timeframe[];

export const SESSION_LABELS: Record<Session, string> = {
  SYDNEY: "Sydney",
  TOKYO: "Tokyo",
  LONDON: "Londres",
  NEW_YORK: "New York",
};
export const SESSIONS = ["SYDNEY", "TOKYO", "LONDON", "NEW_YORK"] as const satisfies readonly Session[];

export const EMOTION_LABELS: Record<Emotion, string> = {
  CALM: "Serein",
  CONFIDENT: "Confiant",
  STRESSED: "Stressé",
  IMPULSIVE: "Impulsif",
  FOMO: "FOMO",
  HESITANT: "Hésitant",
};
export const EMOTIONS = [
  "CALM",
  "CONFIDENT",
  "STRESSED",
  "IMPULSIVE",
  "FOMO",
  "HESITANT",
] as const satisfies readonly Emotion[];

export const CLOSE_TYPES = ["TP", "SL", "BE", "PARTIAL"] as const satisfies readonly CloseType[];

export const ACCOUNT_TYPES = ["DEMO", "REAL", "PROP_FIRM"] as const satisfies readonly AccountType[];

export const ACCOUNT_TYPE_LABELS: Record<AccountType, string> = {
  DEMO: "Démo",
  REAL: "Réel",
  PROP_FIRM: "Prop Firm",
};
