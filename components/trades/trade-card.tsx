import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export type TradePreview = {
  id: string;
  pair: string;
  direction: "BUY" | "SELL";
  profit: number | null;
  resultPips: number | null;
  emotion: string;
  openedAt: string;
  closeType?: string | null;
  planRespected: boolean;
};

export function TradeCard({ trade }: { trade: TradePreview }) {
  const isWin = (trade.profit ?? 0) > 0;
  const isLoss = (trade.profit ?? 0) < 0;

  return (
    <Card className="flex items-start justify-between gap-3">
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="font-semibold tracking-tight">{trade.pair}</span>
          <Badge tone={trade.direction === "BUY" ? "green" : "red"}>
            {trade.direction}
          </Badge>
          {!trade.planRespected && <Badge tone="amber">Plan</Badge>}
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

        <p className="mt-1 text-xs text-neutral-400">{trade.emotion}</p>
      </div>

      <div className="text-right">
        <p
          className={`text-base font-bold ${
            isWin ? "text-emerald-600" : isLoss ? "text-red-600" : "text-neutral-500"
          }`}
        >
          {trade.profit !== null
            ? `${trade.profit > 0 ? "+" : ""}${trade.profit.toFixed(2)}$`
            : "—"}
        </p>
        {trade.resultPips !== null && (
          <p className="text-xs text-neutral-500">
            {trade.resultPips > 0 ? "+" : ""}
            {trade.resultPips} pips
          </p>
        )}
      </div>
    </Card>
  );
}
