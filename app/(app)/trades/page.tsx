import Link from "next/link";
import { requireUserId } from "@/lib/session";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TradeCard } from "@/components/trades/trade-card";

export default async function TradesPage() {
  await requireUserId();

  // Placeholder — sera remplacé par de vrais trades Prisma
  const trades: any[] = [];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-neutral-900">Trades</h1>
          <p className="mt-1 text-sm text-neutral-500">Historique de tes opérations</p>
        </div>
        <Link href="/trades/new">
          <Button className="!px-3 !py-2 text-xs">+ Ajouter</Button>
        </Link>
      </div>

      {trades.length === 0 ? (
        <Card className="flex flex-col items-center gap-4 py-14 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-neutral-100">
            <svg className="h-6 w-6 text-neutral-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <div>
            <p className="font-medium text-neutral-900">Aucun trade enregistré</p>
            <p className="mt-1 text-sm text-neutral-500">
              Commence par logger ta première opération
            </p>
          </div>
          <Link href="/trades/new">
            <Button>Ajouter un trade</Button>
          </Link>
        </Card>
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
