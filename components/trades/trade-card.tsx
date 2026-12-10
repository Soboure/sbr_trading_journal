/**
 * Carte résumé d'un trade (listes et dashboard).
 * Server Component : toute la carte est un lien vers le détail du trade (/trades/[id]).
 */
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { EMOTION_LABELS, type CloseType, type Direction, type Emotion } from "@/lib/trade-options";

/** Les seules données dont la carte a besoin (un sous-ensemble du modèle Trade). */
export type TradePreview = {
  id: string;
  pair: string;
  direction: Direction;
  /** null = trade encore ouvert (pas de résultat). */
  profit: number | null;
  resultPips: number | null;
  emotion: Emotion;
  openedAt: Date | string;
  closeType: CloseType | null;
  planRespected: boolean;
};

export function TradeCard({ trade }: { trade: TradePreview }) {
  const isWin = (trade.profit ?? 0) > 0;
  const isLoss = (trade.profit ?? 0) < 0;
  const profitColor = isWin ? "text-emerald-600" : isLoss ? "text-red-600" : "text-neutral-500";

  return (
    <Link href={`/trades/${trade.id}`} className="block transition active:scale-[0.99]">
    <Card className="flex items-start justify-between gap-3">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="font-semibold tracking-tight">{trade.pair}</span>
          <Badge tone={trade.direction === "BUY" ? "green" : "red"}>{trade.direction}</Badge>
          {!trade.planRespected && <Badge tone="amber">Plan non respecté</Badge>}
        </div>

        <p className="mt-1 text-xs text-neutral-500">
          {new Date(trade.openedAt).toLocaleDateString("fr-FR", {
            day: "2-digit",
            month: "short",
            hour: "2-digit",
            minute: "2-digit",
          })}
          {trade.closeType ? ` · ${trade.closeType}` : " · Ouvert"}
        </p>

        <p className="mt-1 text-xs text-neutral-400">{EMOTION_LABELS[trade.emotion]}</p>
      </div>

      <div className="text-right">
        <p className={`text-base font-bold ${profitColor}`}>
          {trade.profit !== null ? `${trade.profit > 0 ? "+" : ""}${trade.profit.toFixed(2)}$` : "—"}
        </p>
        {trade.resultPips !== null && (
          <p className="text-xs text-neutral-500">
            {trade.resultPips > 0 ? "+" : ""}
            {trade.resultPips} pips
          </p>
        )}
      </div>
    </Card>
    </Link>
  );
}
