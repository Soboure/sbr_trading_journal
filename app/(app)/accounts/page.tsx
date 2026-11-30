import { requireUserId } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default async function AccountsPage() {
  const userId = await requireUserId();

  const accounts = await prisma.tradingAccount.findMany({
    where: { userId },
    orderBy: { name: "asc" },
  });

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-neutral-900">Comptes</h1>
          <p className="mt-1 text-sm text-neutral-500">Tes comptes de trading</p>
        </div>
        <Button className="!px-3 !py-2 text-xs">+ Ajouter</Button>
      </div>

      {accounts.length === 0 ? (
        <Card className="flex flex-col items-center gap-4 py-14 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-neutral-100">
            <svg className="h-6 w-6 text-neutral-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
            </svg>
          </div>
          <div>
            <p className="font-medium text-neutral-900">Aucun compte</p>
            <p className="mt-1 text-sm text-neutral-500">
              Crée ton premier compte (Demo, Real ou Prop Firm)
            </p>
          </div>
          <Button>Créer un compte</Button>
        </Card>
      ) : (
        <div className="space-y-3">
          {accounts.map((account) => (
            <Card key={account.id} className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-neutral-900">{account.name}</p>
                <p className="mt-0.5 text-xs text-neutral-500">
                  {account.broker} · {account.currency}
                </p>
              </div>
              <div className="text-right">
                <Badge
                  tone={
                    account.type === "REAL"
                      ? "green"
                      : account.type === "PROP_FIRM"
                        ? "blue"
                        : "neutral"
                  }
                >
                  {account.type}
                </Badge>
                <p className="mt-1 text-sm font-medium text-neutral-700">
                  {account.initialBalance.toLocaleString("fr-FR")}$
                </p>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
