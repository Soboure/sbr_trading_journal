/**
 * Pastilles colorées d'un trade — UNE seule définition, utilisée par la liste, les cartes et le détail.
 * Direction, type de clôture, émotion et résultat (gagnant / perdant / break-even).
 */
import { Badge } from "@/components/ui/badge";
import { getTradeResult, type TradeResult } from "@/lib/trade-metrics";
import { EMOTION_LABELS, type CloseType, type Direction, type Emotion } from "@/lib/trade-options";

type Tone = "neutral" | "green" | "red" | "blue" | "amber";

export function DirectionBadge({ direction }: { direction: Direction }) {
  return <Badge tone={direction === "BUY" ? "green" : "red"}>{direction}</Badge>;
}

const CLOSE_TONES: Record<CloseType, Tone> = {
  TP: "green",
  SL: "red",
  BE: "neutral",
  PARTIAL: "amber",
};

/** Type de clôture (TP, SL, BE, PARTIAL) — ou "Ouvert" tant que le trade n'est pas clôturé. */
export function CloseTypeBadge({ closeType }: { closeType: CloseType | null }) {
  if (!closeType) return <Badge tone="blue">Ouvert</Badge>;
  return <Badge tone={CLOSE_TONES[closeType]}>{closeType}</Badge>;
}

const EMOTION_TONES: Record<Emotion, Tone> = {
  CALM: "green",
  CONFIDENT: "blue",
  STRESSED: "amber",
  IMPULSIVE: "red",
  FOMO: "red",
  HESITANT: "neutral",
};

export function EmotionBadge({ emotion }: { emotion: Emotion }) {
  return <Badge tone={EMOTION_TONES[emotion]}>{EMOTION_LABELS[emotion]}</Badge>;
}

const RESULT_BADGES: Record<TradeResult, { label: string; tone: Tone }> = {
  WIN: { label: "Gagnant", tone: "green" },
  LOSS: { label: "Perdant", tone: "red" },
  BE: { label: "Break-even", tone: "neutral" },
};

/** Résultat calculé à partir du profit. Un trade ouvert n'a pas encore de résultat (affiche "—"). */
export function ResultBadge({ profit }: { profit: number | null }) {
  const result = getTradeResult(profit);
  if (!result) return <span className="text-neutral-400">—</span>;
  return <Badge tone={RESULT_BADGES[result].tone}>{RESULT_BADGES[result].label}</Badge>;
}

export function PlanBadge({ respected }: { respected: boolean }) {
  return <Badge tone={respected ? "green" : "amber"}>{respected ? "Respecté" : "Non respecté"}</Badge>;
}
