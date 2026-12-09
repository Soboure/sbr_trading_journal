/**
 * Carte résumé d'un trade (version mobile des listes).
 * Server Component : toute la carte est un lien vers le détail du trade (/trades/[id]).
 */
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatPips, formatSigned } from "@/lib/format";
import type { CloseType, Direction, Emotion } from "@/lib/trade-options";
import { CloseTypeBadge, DirectionBadge, EmotionBadge } from "./trade-badges";

/** Les seules données dont une ligne de liste a besoin (un sous-ensemble du modèle Trade). */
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
  const profitColor =
    trade.profit === null || trade.profit === 0
      ? "text-neutral-500"
      : trade.profit > 0
        ? "text-emerald-600"
        : "text-red-600";

  return (
    <Link href={`/trades/${trade.id}`} className="block transition active:scale-[0.99]">
      <Card className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-semibold tracking-tight">{trade.pair}</span>
            <DirectionBadge direction={trade.direction} />
          </div>

          <p className="text-xs text-neutral-500">
            {new Date(trade.openedAt).toLocaleDateString("fr-FR", {
              day: "2-digit",
              month: "short",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>

          <div className="flex flex-wrap gap-1.5">
            <CloseTypeBadge closeType={trade.closeType} />
            <EmotionBadge emotion={trade.emotion} />
            {!trade.planRespected && <Badge tone="amber">Plan non respecté</Badge>}
          </div>
        </div>

        <div className="text-right">
          <p className={`text-base font-bold ${profitColor}`}>
            {trade.profit !== null ? `${formatSigned(trade.profit)}$` : "—"}
          </p>
          {trade.resultPips !== null && (
            <p className="text-xs text-neutral-500">{formatPips(trade.resultPips)} pips</p>
          )}
        </div>
      </Card>
    </Link>
  );
}
