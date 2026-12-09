"use client";

/**
 * Filtres du dashboard : le compte (liste déroulante) et la période (boutons).
 * Chaque filtre est un simple lien vers /dashboard?account=…&period=… : la page (Server Component)
 * relit l'URL et recalcule tout. Le composant est "client" uniquement pour réagir au changement du <select>.
 */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { buildDashboardHref, PERIODS, type Period } from "@/lib/dashboard-filters";

type Props = {
  accounts: { id: string; name: string }[];
  accountId: string | undefined;
  period: Period;
};

export function DashboardFilters({ accounts, accountId, period }: Props) {
  const router = useRouter();

  return (
    <div className="flex flex-wrap items-center gap-3">
      <select
        aria-label="Compte"
        value={accountId ?? ""}
        onChange={(e) => router.push(buildDashboardHref(e.target.value || undefined, period))}
        className="rounded-xl border border-neutral-300 bg-white px-3 py-2 text-sm font-medium outline-none transition focus:border-black"
      >
        <option value="">Tous les comptes</option>
        {accounts.map((a) => (
          <option key={a.id} value={a.id}>
            {a.name}
          </option>
        ))}
      </select>

      <div className="inline-flex rounded-xl border border-neutral-300 bg-white p-0.5" role="group" aria-label="Période">
        {PERIODS.map((p) => (
          <Link
            key={p.value}
            href={buildDashboardHref(accountId, p.value)}
            aria-current={period === p.value ? "true" : undefined}
            className={`rounded-[10px] px-3 py-1.5 text-xs font-medium transition ${
              period === p.value ? "bg-black text-white" : "text-neutral-600 hover:bg-neutral-100"
            }`}
          >
            {p.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
