/**
 * /trades/new — création d'un trade.
 * Le Server Component charge les comptes et stratégies DE L'UTILISATEUR puis les passe
 * au formulaire (Client Component). On ne transmet que `id` et `name`.
 */
import Link from "next/link";
import { requireUserId } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { buttonStyles } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { WalletIcon } from "@/components/ui/icons";
import { TradeForm } from "@/components/trades/trade-form";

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

      {accounts.length === 0 ? (
        // Un trade doit être rattaché à un compte : on en demande d'abord un.
        <EmptyState
          icon={<WalletIcon className="h-6 w-6" strokeWidth={1.5} />}
          title="Crée d'abord un compte"
          description="Chaque trade est rattaché à un compte de trading."
          action={
            <Link href="/accounts" className={buttonStyles()}>
              Créer un compte
            </Link>
          }
        />
      ) : (
        <TradeForm accounts={accounts} strategies={strategies} />
      )}
    </div>
  );
}
