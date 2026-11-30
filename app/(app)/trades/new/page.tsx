import { requireUserId } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { NewTradeForm } from "@/components/trades/new-trade-form";

export default async function NewTradePage() {
  const userId = await requireUserId();

  const [accounts, strategies] = await Promise.all([
    prisma.tradingAccount.findMany({
      where: { userId },
      orderBy: { name: "asc" },
    }),
    prisma.strategy.findMany({
      where: { userId },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-neutral-900">Nouveau trade</h1>
        <p className="mt-1 text-sm text-neutral-500">Enregistre ton opération en détail</p>
      </div>

      <NewTradeForm
        accounts={accounts.map((a) => ({ id: a.id, name: a.name }))}
        strategies={strategies.map((s) => ({ id: s.id, name: s.name }))}
      />
    </div>
  );
}
