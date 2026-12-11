"use client";

/**
 * Courbe d'equity : le P&L cumulé trade après trade (Recharts).
 * Client Component : Recharts dessine dans le navigateur et réagit à la souris (info-bulle).
 * Les données (`points`) sont calculées côté serveur par buildEquityCurve().
 */
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatSigned } from "@/lib/format";
import type { EquityPoint } from "@/lib/trade-metrics";

const GREEN = "#059669";
const RED = "#dc2626";

/** Info-bulle affichée au survol d'un point. */
function EquityTooltip({ active, payload }: { active?: boolean; payload?: ReadonlyArray<{ payload?: EquityPoint }> }) {
  const point = payload?.[0]?.payload;
  if (!active || !point) return null;

  return (
    <div className="rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs shadow-lg">
      {point.n === 0 ? (
        <p className="font-medium text-neutral-900">Point de départ</p>
      ) : (
        <>
          <p className="font-semibold text-neutral-900">
            Trade #{point.n} · {point.pair}
          </p>
          {point.date && (
            <p className="text-neutral-500">
              {new Date(point.date).toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" })}
            </p>
          )}
          <p className={`mt-1 font-medium ${(point.profit ?? 0) >= 0 ? "text-emerald-600" : "text-red-600"}`}>
            {formatSigned(point.profit ?? 0)} $
          </p>
        </>
      )}
      <p className="mt-0.5 text-neutral-600">Cumul : {formatSigned(point.equity)} $</p>
    </div>
  );
}

export function EquityChart({ points }: { points: EquityPoint[] }) {
  const last = points[points.length - 1]?.equity ?? 0;
  const color = last >= 0 ? GREEN : RED;

  return (
    <div className="h-64 w-full sm:h-72" role="img" aria-label="Courbe d'equity : P&L cumulé trade après trade">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={points} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="equity-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.25} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="var(--chart-grid)" strokeDasharray="3 3" />
          <XAxis
            dataKey="n"
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 11, fill: "#737373" }}
            tickFormatter={(n: number) => (n === 0 ? "" : `#${n}`)}
            allowDecimals={false}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            width={48}
            tick={{ fontSize: 11, fill: "#737373" }}
            tickFormatter={(v: number) => `${v}$`}
          />
          <ReferenceLine y={0} stroke="#a3a3a3" />
          <Tooltip content={<EquityTooltip />} cursor={{ stroke: "#a3a3a3", strokeDasharray: "3 3" }} />
          <Area
            type="monotone"
            dataKey="equity"
            stroke={color}
            strokeWidth={2.5}
            fill="url(#equity-fill)"
            dot={{ r: 3, fill: color, strokeWidth: 0 }}
            activeDot={{ r: 5 }}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
