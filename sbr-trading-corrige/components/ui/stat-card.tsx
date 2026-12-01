/** Carte d'indicateur (KPI) du dashboard : libellé, grande valeur, sous-texte coloré. */
import { Card } from "./card";

type Props = {
  label: string;
  value: string;
  sub?: string;
  /** "up" = vert, "down" = rouge, "neutral" = gris (par défaut). */
  trend?: "up" | "down" | "neutral";
};

const trendColors = {
  up: "text-emerald-600",
  down: "text-red-600",
  neutral: "text-neutral-500",
} as const;

export function StatCard({ label, value, sub, trend = "neutral" }: Props) {
  return (
    <Card className="flex flex-col gap-1">
      <p className="text-xs font-medium text-neutral-500">{label}</p>
      <p className="text-xl font-bold tracking-tight text-neutral-900">{value}</p>
      {sub && <p className={`text-xs ${trendColors[trend]}`}>{sub}</p>}
    </Card>
  );
}
