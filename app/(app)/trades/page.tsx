/**
 * /trades — liste des trades de l'utilisateur.
 *
 * Version simple (les 50 derniers). Pagination, onglet "Trades ouverts" et filtres
 * arriveront à l'étape 5.
 */
import Link from "next/link";
import { requireUserId } from "@/lib/session";
import { listRecentTradesForUser } from "@/lib/queries/trades";
import { buttonStyles } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { TradesIcon } from "@/components/ui/icons";
import { TradeCard } from "@/components/trades/trade-card";

export default async function TradesPage() {
  const userId = await requireUserId();
  const trades = await listRecentTradesForUser(userId, 50);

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
