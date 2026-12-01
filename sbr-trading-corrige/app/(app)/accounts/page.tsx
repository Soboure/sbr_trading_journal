/**
 * /accounts — liste des comptes de trading de l'utilisateur.
 *
 * ⚠️ PROVISOIRE : l'affichage fonctionne, mais la création / modification / suppression
 * des comptes (Server Actions + formulaire) arrive à l'étape 3. En attendant, les
 * boutons sont désactivés.
 */
import { requireUserId } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { WalletIcon } from "@/components/ui/icons";
import { ACCOUNT_TYPE_LABELS, type AccountType } from "@/lib/trade-options";

const ACCOUNT_TONES: Record<AccountType, "neutral" | "green" | "blue"> = {
  DEMO: "neutral",
  REAL: "green",
  PROP_FIRM: "blue",
};

export default async function AccountsPage() {
  const userId = await requireUserId();

  const accounts = await prisma.tradingAccount.findMany({
    where: { userId },
    orderBy: { name: "asc" },
  });

  return (
    <div className="space-y-5">
      <PageHeader
        title="Comptes"
        subtitle="Tes comptes de trading"
        action={
          <Button size="sm" disabled title="Disponible à l'étape 3">
            + Ajouter
          </Button>
        }
      />

      {accounts.length === 0 ? (
        <EmptyState
          icon={<WalletIcon className="h-6 w-6" strokeWidth={1.5} />}
          title="Aucun compte"
          description="Crée ton premier compte (Démo, Réel ou Prop Firm)"
          action={
            <Button disabled title="Disponible à l'étape 3">
              Créer un compte
            </Button>
          }
        />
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
                <Badge tone={ACCOUNT_TONES[account.type]}>{ACCOUNT_TYPE_LABELS[account.type]}</Badge>
                <p className="mt-1 text-sm font-medium text-neutral-700">
                  {account.initialBalance.toLocaleString("fr-FR")} {account.currency}
                </p>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
