/**
 * /accounts — gestion des comptes de trading de l'utilisateur.
 * Server Component : il lit la base (filtrée par userId) et passe des données simples
 * à <AccountList>, le Client Component qui gère le formulaire et les boutons.
 */
import { requireUserId } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/ui/page-header";
import { AccountList } from "@/components/accounts/account-list";
import type { AccountItem } from "@/components/accounts/types";

export default async function AccountsPage() {
  const userId = await requireUserId();

  const accounts = await prisma.tradingAccount.findMany({
    where: { userId },
    orderBy: { name: "asc" },
    include: { _count: { select: { trades: true } } },
  });

  // On ne transmet au navigateur que les champs nécessaires.
  const items: AccountItem[] = accounts.map((a) => ({
    id: a.id,
    name: a.name,
    broker: a.broker,
    type: a.type,
    currency: a.currency,
    initialBalance: a.initialBalance,
    tradesCount: a._count.trades,
  }));

  return (
    <div className="space-y-5">
      <PageHeader title="Comptes" subtitle="Tes comptes de trading" />
      <AccountList accounts={items} />
    </div>
  );
}
