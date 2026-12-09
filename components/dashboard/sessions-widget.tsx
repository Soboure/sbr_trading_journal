"use client";

/**
 * Sessions de marché en direct : pour chacune, ouverte ou fermée, et le temps restant
 * avant sa fermeture (ou son ouverture). Le compte à rebours se met à jour chaque seconde.
 * Les heures affichées sont converties dans le fuseau horaire de TON navigateur.
 *
 * Client Component : il dépend de l'heure actuelle, que seul le navigateur connaît.
 */
import { useSyncExternalStore } from "react";
import { Card, CardHeader } from "@/components/ui/card";
import { SESSION_LABELS, SESSIONS, type Session } from "@/lib/trade-options";
import { formatCountdown, getMarketClosure, getSessionStatus } from "@/lib/sessions";

/** Source "heure actuelle" : se rafraîchit chaque seconde. Côté serveur on renvoie 0 (pas d'heure). */
function subscribe(onTick: () => void) {
  const id = setInterval(onTick, 1000);
  return () => clearInterval(id);
}
const getNow = () => Math.floor(Date.now() / 1000) * 1000;
const getServerNow = () => 0;

const timeFormat: Intl.DateTimeFormatOptions = { hour: "2-digit", minute: "2-digit" };

function SessionRow({ session, now }: { session: Session; now: number }) {
  // now === 0 : rendu serveur / premier rendu, avant que l'heure du navigateur soit connue.
  const status = now === 0 ? null : getSessionStatus(session, now);

  return (
    <li className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className={`h-2.5 w-2.5 rounded-full ${status?.isOpen ? "bg-emerald-500 shadow-[0_0_0_4px_rgba(16,185,129,0.15)]" : "bg-neutral-300"}`}
          />
          <div>
            <p className="text-sm font-semibold text-neutral-900">{SESSION_LABELS[session]}</p>
            <p className="text-xs text-neutral-500">
              {status
                ? `${new Date(status.opensAt).toLocaleTimeString("fr-FR", timeFormat)} – ${new Date(status.closesAt).toLocaleTimeString("fr-FR", timeFormat)}`
                : "--:-- – --:--"}
            </p>
          </div>
        </div>

        <div className="text-right">
          <p className="font-mono text-sm font-semibold tabular-nums text-neutral-900">
            {status ? formatCountdown(status.remainingMs) : "--:--:--"}
          </p>
          <p className={`text-xs ${status?.isOpen ? "text-emerald-600" : "text-neutral-500"}`}>
            {status ? (status.isOpen ? "avant la fermeture" : "avant l'ouverture") : " "}
          </p>
        </div>
      </div>

      {status?.isOpen && (
        <div
          className="h-1 overflow-hidden rounded-full bg-neutral-100"
          role="progressbar"
          aria-label={`Avancement de la session ${SESSION_LABELS[session]}`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(status.progress * 100)}
        >
          <div className="h-full rounded-full bg-emerald-500" style={{ width: `${status.progress * 100}%` }} />
        </div>
      )}
    </li>
  );
}

export function SessionsWidget() {
  const now = useSyncExternalStore(subscribe, getNow, getServerNow);

  const market = now === 0 ? null : getMarketClosure(now);
  const londonOpen = now !== 0 && getSessionStatus("LONDON", now).isOpen;
  const newYorkOpen = now !== 0 && getSessionStatus("NEW_YORK", now).isOpen;

  return (
    <Card>
      <CardHeader
        title="Sessions de marché"
        action={
          <span className="font-mono text-xs tabular-nums text-neutral-500">
            {now === 0 ? "--:--:--" : new Date(now).toLocaleTimeString("fr-FR")}
          </span>
        }
      />

      {market?.closed && market.reopensAt !== null && (
        <p className="mb-4 rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-800">
          Marché Forex fermé (week-end). Réouverture {new Date(market.reopensAt).toLocaleString("fr-FR", { weekday: "long", hour: "2-digit", minute: "2-digit" })}.
        </p>
      )}

      {londonOpen && newYorkOpen && (
        <p className="mb-4 rounded-xl bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
          Chevauchement Londres / New York : forte liquidité.
        </p>
      )}

      <ul className="space-y-4">
        {SESSIONS.map((s) => (
          <SessionRow key={s} session={s} now={now} />
        ))}
      </ul>

      <p className="mt-4 text-[11px] leading-relaxed text-neutral-400">
        Horaires indicatifs (8h–17h à Londres, New York et Sydney ; 9h–18h à Tokyo), affichés à ton heure locale.
      </p>
    </Card>
  );
}
