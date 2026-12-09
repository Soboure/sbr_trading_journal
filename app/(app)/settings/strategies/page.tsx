/**
 * /settings/strategies — gestion des stratégies de l'utilisateur.
 * Même schéma que /accounts : le Server Component lit la base (filtrée par userId),
 * le Client Component <StrategyManager> gère l'interactivité.
 */
import { requireUserId } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/ui/page-header";
import { StrategyManager, type StrategyItem } from "@/components/strategies/strategy-manager";

export default async function StrategiesPage() {
  const userId = await requireUserId();

  const strategies = await prisma.strategy.findMany({
    where: { userId },
    orderBy: { name: "asc" },
    include: { _count: { select: { trades: true } } },
  });

  const items: StrategyItem[] = strategies.map((s) => ({
    id: s.id,
    name: s.name,
    tradesCount: s._count.trades,
  }));

  return (
    <div className="max-w-2xl space-y-6">
      <PageHeader title="Stratégies" subtitle="Les méthodes que tu utilises pour trader" />
      <StrategyManager strategies={items} />
    </div>
  );
}
