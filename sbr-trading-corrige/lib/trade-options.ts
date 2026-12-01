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

export const DIRECTIONS: readonly Direction[] = ["BUY", "SELL"];

export const TIMEFRAMES: readonly Timeframe[] = ["M5", "M15", "H1", "H4"];

export const SESSION_LABELS: Record<Session, string> = {
  SYDNEY: "Sydney",
  TOKYO: "Tokyo",
  LONDON: "Londres",
  NEW_YORK: "New York",
};
export const SESSIONS = Object.keys(SESSION_LABELS) as Session[];

export const EMOTION_LABELS: Record<Emotion, string> = {
  CALM: "Serein",
  CONFIDENT: "Confiant",
  STRESSED: "Stressé",
  IMPULSIVE: "Impulsif",
  FOMO: "FOMO",
  HESITANT: "Hésitant",
};
export const EMOTIONS = Object.keys(EMOTION_LABELS) as Emotion[];

export const CLOSE_TYPES: readonly CloseType[] = ["TP", "SL", "BE", "PARTIAL"];

export const ACCOUNT_TYPE_LABELS: Record<AccountType, string> = {
  DEMO: "Démo",
  REAL: "Réel",
  PROP_FIRM: "Prop Firm",
};
