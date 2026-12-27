/**
 * /trades/[id]/edit — modification d'un trade.
 * `[id]` dans le nom du dossier = paramètre d'URL (ex. /trades/abc123/edit).
 * Si le trade n'existe pas OU n'appartient pas à l'utilisateur : page 404 (sans distinction,
 * pour ne pas révéler l'existence des trades des autres).
 */
import { notFound } from "next/navigation";
import { requireUserId } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { getTradeForUser } from "@/lib/queries/trades";
import { PageHeader } from "@/components/ui/page-header";
import { TradeForm } from "@/components/trades/trade-form";
import type { TradeInput } from "@/lib/validations/trade";

export default async function EditTradePage({ params }: { params: Promise<{ id: string }> }) {
  const userId = await requireUserId();
  const { id } = await params; // dans Next 16, `params` est une Promise

  const trade = await getTradeForUser(userId, id);
  if (!trade) notFound();

  const [accounts, strategies] = await Promise.all([
    prisma.tradingAccount.findMany({ where: { userId }, select: { id: true, name: true }, orderBy: { name: "asc" } }),
    prisma.strategy.findMany({ where: { userId }, select: { id: true, name: true }, orderBy: { name: "asc" } }),
  ]);

  // La base contient des `null` ; le formulaire attend `undefined` pour un champ vide.
  // Les dates sont envoyées en ISO : le formulaire les convertit à l'heure locale du navigateur.
  const values: TradeInput = {
    tradingAccountId: trade.tradingAccountId,
    strategyId: trade.strategyId ?? "",
    pair: trade.pair,
    direction: trade.direction,
    timeframe: trade.timeframe,
    session: trade.session,
    openedAt: trade.openedAt.toISOString(),
    entryPrice: trade.entryPrice,
    stopLoss: trade.stopLoss ?? undefined,
    takeProfit: trade.takeProfit ?? undefined,
    lotSize: trade.lotSize,
    riskAmount: trade.riskAmount,
    riskPercent: trade.riskPercent ?? undefined,
    riskReward: trade.riskReward ?? undefined,
    closedAt: trade.closedAt?.toISOString(),
    resultPips: trade.resultPips ?? undefined,
    profit: trade.profit ?? undefined,
    closeType: trade.closeType ?? undefined,
    emotion: trade.emotion,
    planRespected: trade.planRespected,
    entryReason: trade.entryReason ?? undefined,
    postTradeNote: trade.postTradeNote ?? undefined,
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Modifier le trade" subtitle={trade.pair} />
      <TradeForm
        accounts={accounts}
        strategies={strategies}
        trade={{
          id: trade.id,
          screenshotUrl: trade.screenshotUrl,
          postScreenshotUrl: trade.postScreenshotUrl,
          values,
        }}
      />
    </div>
  );
}
