"use client";

/**
 * Graphique en barres horizontales du P&L par catégorie (stratégie, session, paire, timeframe, émotion).
 * Vert = catégorie gagnante, rouge = perdante. Client Component : Recharts dessine dans le navigateur
 * et affiche une info-bulle au survol. Les données viennent de lib/trade-breakdowns.ts.
 */
import { Bar, BarChart, CartesianGrid, Cell, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatSigned } from "@/lib/format";
import type { GroupStat } from "@/lib/trade-breakdowns";

const GREEN = "#059669";
const RED = "#dc2626";

function BarTooltip({ active, payload }: { active?: boolean; payload?: ReadonlyArray<{ payload?: GroupStat }> }) {
  const group = payload?.[0]?.payload;
  if (!active || !group) return null;

  return (
    <div className="rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs shadow-lg">
      <p className="font-semibold text-neutral-900">{group.label}</p>
      <p className={`mt-1 font-medium ${group.pnl >= 0 ? "text-emerald-600" : "text-red-600"}`}>{formatSigned(group.pnl)} $</p>
      <p className="text-neutral-500">
        {group.closedTrades} trade{group.closedTrades > 1 ? "s" : ""} clôturé{group.closedTrades > 1 ? "s" : ""}
        {group.winRate !== null && ` · ${group.winRate.toFixed(0)} % gagnants`}
      </p>
    </div>
  );
}

/** Un nom trop long est coupé dans l'axe (il reste lisible en entier dans l'info-bulle). */
const shorten = (label: string) => (label.length > 16 ? `${label.slice(0, 15)}…` : label);

export function PnlBarChart({ data, title }: { data: GroupStat[]; title: string }) {
  // Hauteur adaptée au nombre de barres : un graphique de 2 barres ne doit pas être immense.
  const height = Math.max(150, data.length * 44 + 36);

  return (
    <div style={{ height }} className="w-full" role="img" aria-label={`${title} : P&L par catégorie, en dollars`}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, left: 0, bottom: 0 }} barCategoryGap={10}>
          <CartesianGrid horizontal={false} stroke="var(--chart-grid)" strokeDasharray="3 3" />
          <XAxis
            type="number"
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 11, fill: "#737373" }}
            tickFormatter={(v: number) => `${v}$`}
          />
          <YAxis
            type="category"
            dataKey="label"
            width={112}
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 12, fill: "var(--chart-text)" }}
            tickFormatter={shorten}
          />
          <ReferenceLine x={0} stroke="#a3a3a3" />
          <Tooltip content={<BarTooltip />} cursor={{ fill: "var(--chart-cursor)" }} />
          <Bar dataKey="pnl" radius={4} isAnimationActive={false}>
            {data.map((group) => (
              <Cell key={group.key} fill={group.pnl >= 0 ? GREEN : RED} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
