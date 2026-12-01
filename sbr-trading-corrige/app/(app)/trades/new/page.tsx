/**
 * /trades/new — page de création d'un trade.
 * Le Server Component charge les comptes et stratégies DE L'UTILISATEUR puis les passe
 * au formulaire (Client Component). On ne transmet que `id` et `name` : rien d'autre
 * ne doit être envoyé au navigateur.
 */
import { requireUserId } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/ui/page-header";
import { NewTradeForm } from "@/components/trades/new-trade-form";

export default async function NewTradePage() {
  const userId = await requireUserId();

  // Les deux requêtes sont indépendantes : on les lance en parallèle.
  const [accounts, strategies] = await Promise.all([
    prisma.tradingAccount.findMany({
      where: { userId },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
    prisma.strategy.findMany({
      where: { userId },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <div className="space-y-5">
      <PageHeader title="Nouveau trade" subtitle="Enregistre ton opération en détail" />
      <NewTradeForm accounts={accounts} strategies={strategies} />
    </div>
  );
}
