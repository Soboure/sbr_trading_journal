/**
 * /trades — liste des trades de l'utilisateur : onglets (Tous / Ouverts), filtres combinables
 * et pagination (20 par page). Tout est piloté par l'URL (voir lib/trade-filters.ts).
 *
 * Server Component : la page lit l'URL, interroge la base (toujours filtrée par utilisateur)
 * et affiche. Aucun JavaScript n'est nécessaire côté navigateur pour filtrer ou paginer.
 */
import Link from "next/link";
import { requireUserId } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { countTradeTabs, listPairsForUser, listTradesPage } from "@/lib/queries/trades";
import { buildTradesHref, countActiveFilters, emptyTradeFilters, parseTradeFilters } from "@/lib/trade-filters";
import { buttonStyles } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { PageHeader } from "@/components/ui/page-header";
import { TradesIcon } from "@/components/ui/icons";
import { TradeList } from "@/components/trades/trade-list";
import { TradesFilters } from "@/components/trades/trades-filters";

export default async function TradesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const userId = await requireUserId();
  const filters = parseTradeFilters(await searchParams); // dans Next 16, `searchParams` est une Promise

  // Requêtes indépendantes : on les lance en parallèle.
  const [{ trades, total, page, pageCount }, counts, accounts, strategies, pairs] = await Promise.all([
    listTradesPage(userId, filters),
    countTradeTabs(userId, filters),
    prisma.tradingAccount.findMany({ where: { userId }, select: { id: true, name: true }, orderBy: { name: "asc" } }),
    prisma.strategy.findMany({ where: { userId }, select: { id: true, name: true }, orderBy: { name: "asc" } }),
    listPairsForUser(userId),
  ]);

  const hasFilters = countActiveFilters(filters) > 0;
  const nothingAtAll = counts.all === 0 && !hasFilters;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Trades"
        subtitle="Historique de tes opérations"
        action={
          <Link href="/trades/new" className={buttonStyles({ size: "sm" })}>
            + Ajouter
          </Link>
        }
      />

      {nothingAtAll ? (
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
        <>
          <TradesFilters filters={filters} accounts={accounts} strategies={strategies} pairs={pairs} counts={counts} />

          {trades.length === 0 ? (
            <EmptyState
              icon={<TradesIcon className="h-6 w-6" strokeWidth={1.5} />}
              title={filters.tab === "open" && !hasFilters ? "Aucun trade ouvert" : "Aucun trade ne correspond"}
              description={
                hasFilters ? "Essaie de retirer ou de modifier un filtre." : "Tous tes trades sont clôturés."
              }
              action={
                hasFilters ? (
                  <Link href={buildTradesHref(emptyTradeFilters(filters.tab))} className={buttonStyles({ variant: "secondary" })}>
                    Réinitialiser les filtres
                  </Link>
                ) : undefined
              }
            />
          ) : (
            <>
              <p className="text-sm text-neutral-500">
                {total} trade{total > 1 ? "s" : ""}
                {filters.tab === "open" ? " ouvert" + (total > 1 ? "s" : "") : ""}
              </p>
              <TradeList trades={trades} />
              <Pagination page={page} pageCount={pageCount} hrefFor={(p) => buildTradesHref(filters, { page: p })} />
            </>
          )}
        </>
      )}
    </div>
  );
}
