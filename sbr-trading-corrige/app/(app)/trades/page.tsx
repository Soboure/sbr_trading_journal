/**
 * /trades — liste des trades de l'utilisateur.
 *
 * ⚠️ PROVISOIRE : la liste est vide. À l'étape 5 on lira les vrais trades avec
 * Prisma (toujours filtrés par utilisateur), avec pagination et filtres.
 */
import Link from "next/link";
import { requireUserId } from "@/lib/session";
import { buttonStyles } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { TradesIcon } from "@/components/ui/icons";
import { TradeCard, type TradePreview } from "@/components/trades/trade-card";

export default async function TradesPage() {
  await requireUserId();

  // TODO étape 5 : prisma.trade.findMany({ where: { tradingAccount: { userId } } })
  const trades: TradePreview[] = [];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Trades"
        subtitle="Historique de tes opérations"
        action={
          <Link href="/trades/new" className={buttonStyles({ size: "sm" })}>
            + Ajouter
          </Link>
        }
      />

      {trades.length === 0 ? (
        <EmptyState
          icon={<TradesIcon className="h-6 w-6" strokeWidth={1.5} />}
          title="Aucun trade enregistré"
          description="Commence par noter ta première opération"
          action={
            <Link href="/trades/new" className={buttonStyles()}>
              Ajouter un trade
            </Link>
          }
        />
      ) : (
        <div className="space-y-3">
          {trades.map((trade) => (
            <TradeCard key={trade.id} trade={trade} />
          ))}
        </div>
      )}
    </div>
  );
}
