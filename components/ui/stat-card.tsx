import { Card } from "./card";

type Props = {
  label: string;
  value: string;
  sub?: string;
  trend?: "up" | "down" | "neutral";
};

export function StatCard({ label, value, sub, trend = "neutral" }: Props) {
  const trendColor =
    trend === "up"
      ? "text-emerald-600"
      : trend === "down"
        ? "text-red-600"
        : "text-neutral-500";

  return (
    <Card className="flex flex-col gap-1">
      <p className="text-xs font-medium text-neutral-500">{label}</p>
      <p className="text-xl font-bold tracking-tight text-neutral-900">{value}</p>
      {sub && <p className={`text-xs ${trendColor}`}>{sub}</p>}
    </Card>
  );
}
