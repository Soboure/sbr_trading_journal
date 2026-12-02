/**
 * Lectures de trades — SERVEUR uniquement.
 *
 * Un trade n'a pas de `userId` : il appartient à un compte (TradingAccount), qui
 * appartient à un utilisateur. Le filtre `tradingAccount: { userId }` est donc ce qui
 * garantit qu'on ne lit JAMAIS le trade de quelqu'un d'autre. Toute lecture de trades
 * doit passer par ces fonctions.
 */
import { prisma } from "@/lib/prisma";

/** Un trade complet (avec nom du compte et de la stratégie) — ou null s'il n'est pas à l'utilisateur. */
export function getTradeForUser(userId: string, tradeId: string) {
  return prisma.trade.findFirst({
    where: { id: tradeId, tradingAccount: { userId } },
    include: {
      tradingAccount: { select: { name: true, currency: true } },
      strategy: { select: { name: true } },
    },
  });
}

/** Les derniers trades de l'utilisateur, du plus récent au plus ancien. */
export function listRecentTradesForUser(userId: string, take: number) {
  return prisma.trade.findMany({
    where: { tradingAccount: { userId } },
    orderBy: { openedAt: "desc" },
    take,
    select: {
      id: true,
      pair: true,
      direction: true,
      profit: true,
      resultPips: true,
      emotion: true,
      openedAt: true,
      closeType: true,
      planRespected: true,
    },
  });
}
