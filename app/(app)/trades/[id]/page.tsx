/**
 * /trades/[id] — détail d'un trade : chiffres clés, informations, notes et photos avant/après.
 * Les valeurs "résultat" et "R multiple" sont CALCULÉES (lib/trade-metrics.ts), jamais saisies.
 */
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUserId } from "@/lib/session";
import { getTradeForUser } from "@/lib/queries/trades";
import { getRMultiple, getTradeResult, type TradeResult } from "@/lib/trade-metrics";
import { formatDateTime, formatSigned } from "@/lib/format";
import { EMOTION_LABELS, SESSION_LABELS } from "@/lib/trade-options";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { StatCard } from "@/components/ui/stat-card";
import { DeleteTradeButton } from "@/components/trades/delete-trade-button";

const RESULT_BADGES: Record<TradeResult, { label: string; tone: "green" | "red" | "neutral" }> = {
  WIN: { label: "Gagnant", tone: "green" },
  LOSS: { label: "Perdant", tone: "red" },
  BE: { label: "Break-even", tone: "neutral" },
};

/** Une ligne "libellé : valeur" de la carte d'informations. */
function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2 text-sm">
      <dt className="text-neutral-500">{label}</dt>
      <dd className="text-right font-medium text-neutral-900">{value}</dd>
    </div>
  );
}

/** Une photo du trade, cliquable pour l'ouvrir en grand. N'affiche rien s'il n'y en a pas. */
function TradePhoto({ title, url, pair }: { title: string; url: string | null; pair: string }) {
  if (!url) return null;
  return (
    <Card>
      <CardHeader title={title} />
      <a href={url} target="_blank" rel="noopener noreferrer">
        {/* <img> plutôt que next/image : le fichier est ajouté pendant que le site tourne. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={url} alt={`${title} : ${pair}`} className="w-full rounded-xl" />
      </a>
    </Card>
  );
}

export default async function TradeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const userId = await requireUserId();
  const { id } = await params;

  const trade = await getTradeForUser(userId, id);
  if (!trade) notFound();

  const result = getTradeResult(trade.profit);
  const rMultiple = getRMultiple(trade.profit, trade.riskAmount);
  const currency = trade.tradingAccount.currency;
  const trend = result === "WIN" ? "up" : result === "LOSS" ? "down" : "neutral";

  return (
    <div className="space-y-6">
      <Link href="/trades" className="text-xs font-medium text-neutral-500">
        ← Retour aux trades
      </Link>

      {/* En-tête : paire + badges */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{trade.pair}</h1>
        <div className="mt-2 flex flex-wrap gap-2">
          <Badge tone={trade.direction === "BUY" ? "green" : "red"}>{trade.direction}</Badge>
          {result ? (
            <Badge tone={RESULT_BADGES[result].tone}>{RESULT_BADGES[result].label}</Badge>
          ) : (
            <Badge tone="blue">Ouvert</Badge>
          )}
          {trade.closeType && <Badge>{trade.closeType}</Badge>}
          <Badge>{EMOTION_LABELS[trade.emotion]}</Badge>
          <Badge tone={trade.planRespected ? "green" : "amber"}>
            {trade.planRespected ? "Plan respecté" : "Plan non respecté"}
          </Badge>
        </div>
      </div>

      {/* Chiffres clés */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        <StatCard
          label="Gain / Perte"
          value={trade.profit !== null ? `${formatSigned(trade.profit)} ${currency}` : "—"}
          trend={trend}
        />
        <StatCard label="R multiple" value={rMultiple !== null ? `${formatSigned(rMultiple)}R` : "—"} trend={trend} />
        <StatCard label="Pips" value={trade.resultPips !== null ? formatSigned(trade.resultPips, 1) : "—"} />
        <StatCard label="R:R prévu" value={trade.riskReward !== null ? String(trade.riskReward) : "—"} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
      {/* Informations */}
      <Card>
        <CardHeader title="Informations" />
        <dl className="divide-y divide-neutral-100">
          <InfoRow label="Compte" value={trade.tradingAccount.name} />
          <InfoRow label="Stratégie" value={trade.strategy?.name ?? "Aucune"} />
          <InfoRow label="Timeframe" value={trade.timeframe} />
          <InfoRow label="Session" value={SESSION_LABELS[trade.session]} />
          <InfoRow label="Ouvert le" value={formatDateTime(trade.openedAt)} />
          <InfoRow label="Clôturé le" value={trade.closedAt ? formatDateTime(trade.closedAt) : "—"} />
          <InfoRow label="Entrée" value={trade.entryPrice} />
          <InfoRow label="Stop Loss" value={trade.stopLoss ?? "—"} />
          <InfoRow label="Take Profit" value={trade.takeProfit ?? "—"} />
          <InfoRow label="Lot" value={trade.lotSize} />
          <InfoRow
            label="Risque"
            value={`${trade.riskAmount} ${currency}${trade.riskPercent !== null ? ` (${trade.riskPercent} %)` : ""}`}
          />
        </dl>
      </Card>

      <div className="space-y-6">
      {/* Notes */}
      {trade.entryReason && (
        <Card>
          <CardHeader title="Raison d'entrée" />
          <p className="whitespace-pre-wrap text-sm text-neutral-700">{trade.entryReason}</p>
        </Card>
      )}
      {trade.postTradeNote && (
        <Card>
          <CardHeader title="Note post-trade" />
          <p className="whitespace-pre-wrap text-sm text-neutral-700">{trade.postTradeNote}</p>
        </Card>
      )}

      {/* Photos : avant (prise du trade) puis après (résultat) */}
      <TradePhoto title="Avant le trade" url={trade.screenshotUrl} pair={trade.pair} />
      <TradePhoto title="Après le trade" url={trade.postScreenshotUrl} pair={trade.pair} />
      </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-3 pb-6">
        <Link href={`/trades/${trade.id}/edit`} className={buttonStyles({ variant: "secondary" })}>
          Modifier
        </Link>
        <DeleteTradeButton tradeId={trade.id} />
      </div>
    </div>
  );
}
