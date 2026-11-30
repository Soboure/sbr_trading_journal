import { requireUserId } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export default async function DashboardPage() {
  const userId = await requireUserId();
  const strategies = await prisma.strategy.findMany({ where: { userId } });

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
      <p className="mt-2 text-neutral-500">
        Stratégies : {strategies.map((s) => s.name).join(", ")}
      </p>
    </div>
  );
}