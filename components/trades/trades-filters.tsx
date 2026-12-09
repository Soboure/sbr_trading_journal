/**
 * Onglets (Tous / Trades ouverts) et panneau de filtres de /trades.
 *
 * Server Component, SANS JavaScript côté navigateur : le panneau est un simple <form method="get">.
 * Quand on clique sur "Appliquer", le navigateur recharge /trades?compte=…&paire=… et le serveur
 * relit l'URL (voir lib/trade-filters.ts). Les onglets et la pagination sont de simples liens.
 */
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button, buttonStyles } from "@/components/ui/button";
import { inputClass } from "@/components/ui/field";
import { PERIODS } from "@/lib/dashboard-filters";
import { buildTradesHref, countActiveFilters, emptyTradeFilters, type TradeFilters } from "@/lib/trade-filters";
import {
  DIRECTIONS,
  EMOTIONS,
  EMOTION_LABELS,
  SESSIONS,
  SESSION_LABELS,
  TIMEFRAMES,
} from "@/lib/trade-options";

type Option = { value: string; label: string };

type Props = {
  filters: TradeFilters;
  accounts: { id: string; name: string }[];
  strategies: { id: string; name: string }[];
  pairs: string[];
  counts: { all: number; open: number };
};

/** Une liste déroulante du formulaire. `value` = la valeur actuellement filtrée (vide = "Tous"). */
function SelectField({
  name,
  label,
  value,
  options,
  allLabel = "Tous",
}: {
  name: string;
  label: string;
  value: string | undefined;
  options: Option[];
  allLabel?: string;
}) {
  return (
    <div>
      <label htmlFor={`filter-${name}`} className="mb-1.5 block text-xs font-medium text-neutral-600">
        {label}
      </label>
      <select id={`filter-${name}`} name={name} defaultValue={value ?? ""} className={inputClass}>
        <option value="">{allLabel}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function Tab({ href, active, label, count }: { href: string; active: boolean; label: string; count: number }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`flex items-center gap-2 rounded-[10px] px-4 py-2 text-sm font-medium transition ${
        active ? "bg-black text-white" : "text-neutral-600 hover:bg-neutral-100"
      }`}
    >
      {label}
      <span className={`rounded-full px-2 py-0.5 text-xs ${active ? "bg-white/20" : "bg-neutral-100 text-neutral-500"}`}>
        {count}
      </span>
    </Link>
  );
}

export function TradesFilters({ filters, accounts, strategies, pairs, counts }: Props) {
  const activeCount = countActiveFilters(filters);

  return (
    <div className="space-y-4">
      {/* Onglets : on change d'onglet en gardant les filtres, et on revient à la page 1 */}
      <div className="inline-flex rounded-xl border border-neutral-300 bg-white p-0.5" role="group" aria-label="Type de trades">
        <Tab href={buildTradesHref(filters, { tab: "all", page: 1 })} active={filters.tab === "all"} label="Tous" count={counts.all} />
        <Tab href={buildTradesHref(filters, { tab: "open", page: 1 })} active={filters.tab === "open"} label="Trades ouverts" count={counts.open} />
      </div>

      {/* Panneau de filtres : ouvert automatiquement quand au moins un filtre est actif */}
      <details open={activeCount > 0} className="rounded-2xl border border-neutral-200 bg-white shadow-sm">
        <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-sm font-semibold text-neutral-900 [&::-webkit-details-marker]:hidden">
          <span className="flex items-center gap-2">
            Filtres
            {activeCount > 0 && <Badge tone="blue">{activeCount} actif{activeCount > 1 ? "s" : ""}</Badge>}
          </span>
          <span aria-hidden="true" className="text-neutral-400">
            ▾
          </span>
        </summary>

        <form method="get" action="/trades" className="grid grid-cols-2 gap-3 border-t border-neutral-200 p-4 md:grid-cols-3 lg:grid-cols-4">
          {/* L'onglet est conservé quand on applique les filtres */}
          <input type="hidden" name="tab" value={filters.tab} />

          <SelectField
            name="account"
            label="Compte"
            value={filters.accountId}
            options={accounts.map((a) => ({ value: a.id, label: a.name }))}
          />
          <SelectField name="pair" label="Paire" value={filters.pair} options={pairs.map((p) => ({ value: p, label: p }))} />
          <SelectField
            name="strategy"
            label="Stratégie"
            value={filters.strategy}
            options={[{ value: "none", label: "Sans stratégie" }, ...strategies.map((s) => ({ value: s.id, label: s.name }))]}
          />
          <SelectField
            name="session"
            label="Session"
            value={filters.session}
            options={SESSIONS.map((s) => ({ value: s, label: SESSION_LABELS[s] }))}
          />
          <SelectField
            name="timeframe"
            label="Timeframe"
            value={filters.timeframe}
            options={TIMEFRAMES.map((t) => ({ value: t, label: t }))}
          />
          <SelectField
            name="direction"
            label="Sens"
            value={filters.direction}
            options={DIRECTIONS.map((d) => ({ value: d, label: d }))}
          />
          <SelectField
            name="emotion"
            label="Émotion"
            value={filters.emotion}
            options={EMOTIONS.map((e) => ({ value: e, label: EMOTION_LABELS[e] }))}
          />
          <SelectField
            name="plan"
            label="Plan"
            value={filters.plan}
            options={[
              { value: "yes", label: "Respecté" },
              { value: "no", label: "Non respecté" },
            ]}
          />
          <SelectField
            name="period"
            label="Période"
            value={filters.period === "all" ? undefined : filters.period}
            allLabel="Tout"
            options={PERIODS.filter((p) => p.value !== "all").map((p) => ({ value: p.value, label: `${p.days} derniers jours` }))}
          />

          <div className="col-span-2 flex flex-wrap gap-2 pt-1 md:col-span-3 lg:col-span-4">
            <Button type="submit">Appliquer</Button>
            <Link href={buildTradesHref(emptyTradeFilters(filters.tab))} className={buttonStyles({ variant: "secondary" })}>
              Réinitialiser
            </Link>
          </div>
        </form>
      </details>
    </div>
  );
}
