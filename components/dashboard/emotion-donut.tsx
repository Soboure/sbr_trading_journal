"use client";

/**
 * Répartition des émotions en anneau (Recharts) + légende chiffrée.
 * Calculée sur TOUS les trades (même ouverts) : l'émotion est notée dès l'entrée.
 */
import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";
import type { EmotionShare } from "@/lib/trade-breakdowns";
import type { Emotion } from "@/lib/trade-options";

/** Une couleur par émotion : vert/bleu = état favorable, orange/rouge = état à surveiller. */
const EMOTION_COLORS: Record<Emotion, string> = {
  CALM: "#059669",
  CONFIDENT: "#2563eb",
  STRESSED: "#d97706",
  IMPULSIVE: "#dc2626",
  FOMO: "#be185d",
  HESITANT: "#737373",
};

export function EmotionDonut({ shares }: { shares: EmotionShare[] }) {
  const total = shares.reduce((sum, s) => sum + s.count, 0);

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row">
      <div
        className="relative h-44 w-44 shrink-0"
        role="img"
        aria-label={`Répartition des ${total} trades par émotion`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={shares}
              dataKey="count"
              nameKey="label"
              innerRadius={52}
              outerRadius={80}
              paddingAngle={shares.length > 1 ? 2 : 0}
              stroke="none"
              isAnimationActive={false}
            >
              {shares.map((s) => (
                <Cell key={s.emotion} fill={EMOTION_COLORS[s.emotion]} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        {/* Total au centre de l'anneau */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-heading text-2xl font-extrabold tracking-tight text-neutral-950">{total}</span>
          <span className="text-[11px] text-neutral-500">trade{total > 1 ? "s" : ""}</span>
        </div>
      </div>

      <ul className="w-full space-y-2 text-sm">
        {shares.map((s) => (
          <li key={s.emotion} className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2 text-neutral-700">
              <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: EMOTION_COLORS[s.emotion] }} />
              {s.label}
            </span>
            <span className="tabular-nums text-neutral-500">
              <span className="font-semibold text-neutral-900">{s.count}</span> · {s.percent.toFixed(0)} %
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
