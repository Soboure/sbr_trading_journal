/**
 * Liste de trades responsive :
 *  - mobile : une carte par trade (TradeCard)
 *  - tablette / ordinateur (≥ 768 px) : un tableau, plus lisible pour comparer
 * `compact` retire les colonnes secondaires (utile dans une zone étroite comme le dashboard).
 */
import Link from "next/link";
import { formatPips, formatSigned } from "@/lib/format";
import { CloseTypeBadge, DirectionBadge, EmotionBadge, PlanBadge, ResultBadge } from "./trade-badges";
import { TradeCard, type TradePreview } from "./trade-card";

function profitColor(profit: number | null) {
  if (profit === null || profit === 0) return "text-neutral-500";
  return profit > 0 ? "text-emerald-600" : "text-red-600";
}

/** Chaque cellule contient un lien : toute la ligne est cliquable. */
function Cell({
  id,
  children,
  align = "left",
}: {
  id: string;
  children: React.ReactNode;
  align?: "left" | "right";
}) {
  return (
    <td className="p-0">
      <Link href={`/trades/${id}`} className={`block px-4 py-3 ${align === "right" ? "text-right" : ""}`}>
        {children}
      </Link>
    </td>
  );
}

export function TradeList({ trades, compact = false }: { trades: TradePreview[]; compact?: boolean }) {
  const th = "px-4 py-3 text-xs font-medium uppercase tracking-wide text-neutral-500";

  return (
    <>
      {/* Mobile : cartes */}
      <div className="space-y-3 md:hidden">
        {trades.map((trade) => (
          <TradeCard key={trade.id} trade={trade} />
        ))}
      </div>

      {/* Tablette / ordinateur : tableau */}
      <div className="hidden overflow-x-auto rounded-2xl border border-neutral-200 bg-white shadow-sm md:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-neutral-200 bg-neutral-50/70">
            <tr>
              <th className={th}>Date</th>
              <th className={th}>Paire</th>
              <th className={th}>Sens</th>
              {!compact && <th className={th}>Clôture</th>}
              {!compact && <th className={th}>Résultat</th>}
              {!compact && <th className={th}>Émotion</th>}
              {!compact && <th className={th}>Plan</th>}
              <th className={`${th} text-right`}>Pips</th>
              <th className={`${th} text-right`}>P&amp;L</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {trades.map((t) => (
              <tr key={t.id} className="transition-colors hover:bg-neutral-50">
                <Cell id={t.id}>
                  <span className="whitespace-nowrap text-neutral-500">
                    {new Date(t.openedAt).toLocaleDateString("fr-FR", { day: "2-digit", month: "short" })}
                  </span>
                </Cell>
                <Cell id={t.id}>
                  <span className="font-semibold text-neutral-900">{t.pair}</span>
                </Cell>
                <Cell id={t.id}>
                  <DirectionBadge direction={t.direction} />
                </Cell>
                {!compact && (
                  <Cell id={t.id}>
                    <CloseTypeBadge closeType={t.closeType} />
                  </Cell>
                )}
                {!compact && (
                  <Cell id={t.id}>
                    <ResultBadge profit={t.profit} />
                  </Cell>
                )}
                {!compact && (
                  <Cell id={t.id}>
                    <EmotionBadge emotion={t.emotion} />
                  </Cell>
                )}
                {!compact && (
                  <Cell id={t.id}>
                    <PlanBadge respected={t.planRespected} />
                  </Cell>
                )}
                <Cell id={t.id} align="right">
                  <span className="text-neutral-600">{t.resultPips !== null ? formatPips(t.resultPips) : "—"}</span>
                </Cell>
                <Cell id={t.id} align="right">
                  <span className={`font-semibold ${profitColor(t.profit)}`}>
                    {t.profit !== null ? `${formatSigned(t.profit)} $` : "—"}
                  </span>
                </Cell>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
