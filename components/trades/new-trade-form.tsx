"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

type Option = { id: string; name: string };

type Props = {
  accounts: Option[];
  strategies: Option[];
};

const DIRECTIONS = ["BUY", "SELL"] as const;
const TIMEFRAMES = ["M5", "M15", "H1", "H4"] as const;
const SESSIONS = ["SYDNEY", "TOKYO", "LONDON", "NEW_YORK"] as const;
const EMOTIONS = ["CALM", "CONFIDENT", "STRESSED", "IMPULSIVE", "FOMO", "HESITANT"] as const;
const CLOSE_TYPES = ["TP", "SL", "BE", "PARTIAL"] as const;

export function NewTradeForm({ accounts, strategies }: Props) {
  const [direction, setDirection] = useState<"BUY" | "SELL">("BUY");
  const [emotion, setEmotion] = useState<string>("CALM");
  const [planRespected, setPlanRespected] = useState(true);

  return (
    <form className="space-y-5" onSubmit={(e) => e.preventDefault()}>
      {/* Compte + Stratégie */}
      <Card className="space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-neutral-600">Compte</label>
          <select
            className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-3 text-sm outline-none focus:border-black"
            defaultValue={accounts[0]?.id}
          >
            {accounts.length === 0 ? (
              <option value="">Aucun compte — crée-en un d'abord</option>
            ) : (
              accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))
            )}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-neutral-600">Stratégie</label>
          <select className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-3 text-sm outline-none focus:border-black">
            <option value="">— Aucune —</option>
            {strategies.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
      </Card>

      {/* Pair + Direction */}
      <Card className="space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-neutral-600">Paire</label>
          <input
            type="text"
            placeholder="EURUSD, XAUUSD, NAS100..."
            className="w-full rounded-xl border border-neutral-300 px-3 py-3 text-sm outline-none focus:border-black uppercase"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-neutral-600">Direction</label>
          <div className="grid grid-cols-2 gap-2">
            {DIRECTIONS.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDirection(d)}
                className={`rounded-xl py-3 text-sm font-semibold transition ${
                  direction === d
                    ? d === "BUY"
                      ? "bg-emerald-600 text-white"
                      : "bg-red-600 text-white"
                    : "bg-neutral-100 text-neutral-600"
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-neutral-600">Timeframe</label>
            <select className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-3 text-sm outline-none focus:border-black">
              {TIMEFRAMES.map((tf) => (
                <option key={tf} value={tf}>
                  {tf}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-neutral-600">Session</label>
            <select className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-3 text-sm outline-none focus:border-black">
              {SESSIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      {/* Prix */}
      <Card className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-neutral-600">Entry</label>
            <input
              type="number"
              step="any"
              placeholder="1.0850"
              className="w-full rounded-xl border border-neutral-300 px-3 py-3 text-sm outline-none focus:border-black"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-neutral-600">Lot size</label>
            <input
              type="number"
              step="0.01"
              placeholder="0.10"
              className="w-full rounded-xl border border-neutral-300 px-3 py-3 text-sm outline-none focus:border-black"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-neutral-600">Stop Loss</label>
            <input
              type="number"
              step="any"
              placeholder="1.0800"
              className="w-full rounded-xl border border-neutral-300 px-3 py-3 text-sm outline-none focus:border-black"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-neutral-600">Take Profit</label>
            <input
              type="number"
              step="any"
              placeholder="1.0950"
              className="w-full rounded-xl border border-neutral-300 px-3 py-3 text-sm outline-none focus:border-black"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-neutral-600">Risk ($)</label>
            <input
              type="number"
              step="0.01"
              placeholder="50"
              className="w-full rounded-xl border border-neutral-300 px-3 py-3 text-sm outline-none focus:border-black"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-neutral-600">R:R</label>
            <input
              type="number"
              step="0.1"
              placeholder="2.0"
              className="w-full rounded-xl border border-neutral-300 px-3 py-3 text-sm outline-none focus:border-black"
            />
          </div>
        </div>
      </Card>

      {/* Résultat (si trade fermé) */}
      <Card className="space-y-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
          Résultat (optionnel)
        </p>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-neutral-600">Profit ($)</label>
            <input
              type="number"
              step="0.01"
              placeholder="+120 ou -45"
              className="w-full rounded-xl border border-neutral-300 px-3 py-3 text-sm outline-none focus:border-black"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-neutral-600">Pips</label>
            <input
              type="number"
              step="0.1"
              placeholder="+35"
              className="w-full rounded-xl border border-neutral-300 px-3 py-3 text-sm outline-none focus:border-black"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-neutral-600">Type de clôture</label>
          <div className="grid grid-cols-4 gap-2">
            {CLOSE_TYPES.map((ct) => (
              <button
                key={ct}
                type="button"
                className="rounded-xl bg-neutral-100 py-2.5 text-xs font-semibold text-neutral-600 transition active:bg-neutral-200"
              >
                {ct}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Psychologie */}
      <Card className="space-y-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
          Psychologie
        </p>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-neutral-600">Émotion</label>
          <div className="flex flex-wrap gap-2">
            {EMOTIONS.map((e) => (
              <button
                key={e}
                type="button"
                onClick={() => setEmotion(e)}
                className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                  emotion === e
                    ? "bg-black text-white"
                    : "bg-neutral-100 text-neutral-600"
                }`}
              >
                {e}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-neutral-700">Plan respecté ?</span>
          <button
            type="button"
            onClick={() => setPlanRespected(!planRespected)}
            className={`relative h-7 w-12 rounded-full transition ${
              planRespected ? "bg-emerald-500" : "bg-neutral-300"
            }`}
          >
            <span
              className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition ${
                planRespected ? "left-5" : "left-0.5"
              }`}
            />
          </button>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-neutral-600">
            Raison d'entrée
          </label>
          <textarea
            rows={2}
            placeholder="Pourquoi as-tu pris ce trade ?"
            className="w-full rounded-xl border border-neutral-300 px-3 py-3 text-sm outline-none focus:border-black resize-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-neutral-600">
            Note post-trade
          </label>
          <textarea
            rows={2}
            placeholder="Ce que tu retiens..."
            className="w-full rounded-xl border border-neutral-300 px-3 py-3 text-sm outline-none focus:border-black resize-none"
          />
        </div>
      </Card>

      <div className="pb-6">
        <Button fullWidth type="submit">
          Enregistrer le trade
        </Button>
        <p className="mt-3 text-center text-xs text-neutral-400">
          La sauvegarde sera branchée dans l'étape suivante
        </p>
      </div>
    </form>
  );
}
