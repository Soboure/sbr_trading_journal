"use client";

/**
 * Formulaire de création d'un trade.
 *
 * Client Component ("use client") : il garde en mémoire (useState) les choix de
 * l'utilisateur (direction, émotion…).
 *
 * ⚠️ PROVISOIRE : le bouton n'enregistre rien pour l'instant. À l'étape 4 on le
 * branchera avec React Hook Form + Zod + une Server Action (et l'upload de la
 * capture d'écran). Les champs ont déjà un `name` pour faciliter ce branchement.
 */
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, inputClass } from "@/components/ui/field";
import {
  CLOSE_TYPES,
  DIRECTIONS,
  EMOTIONS,
  EMOTION_LABELS,
  SESSIONS,
  SESSION_LABELS,
  TIMEFRAMES,
  type CloseType,
  type Direction,
  type Emotion,
} from "@/lib/trade-options";

type Option = { id: string; name: string };

type Props = {
  accounts: Option[];
  strategies: Option[];
};

/** Titre de section en petites majuscules grises. */
function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">{children}</p>
  );
}

export function NewTradeForm({ accounts, strategies }: Props) {
  const [direction, setDirection] = useState<Direction>("BUY");
  const [closeType, setCloseType] = useState<CloseType | null>(null);
  const [emotion, setEmotion] = useState<Emotion>("CALM");
  const [planRespected, setPlanRespected] = useState(true);

  return (
    // preventDefault : on empêche le rechargement de la page tant que l'étape 4 n'est pas faite.
    <form className="space-y-5" onSubmit={(e) => e.preventDefault()}>
      {/* ── Setup : compte et stratégie ── */}
      <Card className="space-y-4">
        <Field label="Compte" htmlFor="tradingAccountId">
          <select
            id="tradingAccountId"
            name="tradingAccountId"
            className={inputClass}
            defaultValue={accounts[0]?.id}
          >
            {accounts.length === 0 ? (
              <option value="">Aucun compte — crée-en un d&apos;abord</option>
            ) : (
              accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))
            )}
          </select>
        </Field>

        <Field label="Stratégie" htmlFor="strategyId">
          <select id="strategyId" name="strategyId" className={inputClass}>
            <option value="">— Aucune —</option>
            {strategies.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </Field>
      </Card>

      {/* ── Setup : paire, direction, timeframe, session ── */}
      <Card className="space-y-4">
        <Field label="Paire" htmlFor="pair">
          <input
            id="pair"
            name="pair"
            type="text"
            placeholder="EURUSD, XAUUSD, NAS100..."
            className={`${inputClass} uppercase`}
          />
        </Field>

        <div>
          <p className="mb-1.5 text-xs font-medium text-neutral-600">Direction</p>
          <div className="grid grid-cols-2 gap-2">
            {DIRECTIONS.map((d) => {
              const selectedColor = d === "BUY" ? "bg-emerald-600 text-white" : "bg-red-600 text-white";
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDirection(d)}
                  aria-pressed={direction === d}
                  className={`rounded-xl py-3 text-sm font-semibold transition ${
                    direction === d ? selectedColor : "bg-neutral-100 text-neutral-600"
                  }`}
                >
                  {d}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Timeframe" htmlFor="timeframe">
            <select id="timeframe" name="timeframe" className={inputClass}>
              {TIMEFRAMES.map((tf) => (
                <option key={tf} value={tf}>
                  {tf}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Session" htmlFor="session">
            <select id="session" name="session" className={inputClass}>
              {SESSIONS.map((s) => (
                <option key={s} value={s}>
                  {SESSION_LABELS[s]}
                </option>
              ))}
            </select>
          </Field>
        </div>
      </Card>

      {/* ── Exécution : prix, lot, risque ── */}
      <Card className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Entrée" htmlFor="entryPrice">
            <input id="entryPrice" name="entryPrice" type="number" step="any" placeholder="1.0850" className={inputClass} />
          </Field>
          <Field label="Taille de lot" htmlFor="lotSize">
            <input id="lotSize" name="lotSize" type="number" step="0.01" placeholder="0.10" className={inputClass} />
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Stop Loss" htmlFor="stopLoss">
            <input id="stopLoss" name="stopLoss" type="number" step="any" placeholder="1.0800" className={inputClass} />
          </Field>
          <Field label="Take Profit" htmlFor="takeProfit">
            <input id="takeProfit" name="takeProfit" type="number" step="any" placeholder="1.0950" className={inputClass} />
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Risque ($)" htmlFor="riskAmount">
            <input id="riskAmount" name="riskAmount" type="number" step="0.01" placeholder="50" className={inputClass} />
          </Field>
          <Field label="Ratio R:R" htmlFor="riskReward">
            <input id="riskReward" name="riskReward" type="number" step="0.1" placeholder="2.0" className={inputClass} />
          </Field>
        </div>
      </Card>

      {/* ── Résultat (vide tant que le trade est ouvert) ── */}
      <Card className="space-y-4">
        <SectionTitle>Résultat (optionnel)</SectionTitle>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Profit ($)" htmlFor="profit">
            <input id="profit" name="profit" type="number" step="0.01" placeholder="+120 ou -45" className={inputClass} />
          </Field>
          <Field label="Pips" htmlFor="resultPips">
            <input id="resultPips" name="resultPips" type="number" step="0.1" placeholder="+35" className={inputClass} />
          </Field>
        </div>

        <div>
          <p className="mb-1.5 text-xs font-medium text-neutral-600">Type de clôture</p>
          <div className="grid grid-cols-4 gap-2">
            {CLOSE_TYPES.map((ct) => (
              <button
                key={ct}
                type="button"
                // Un second clic sur le bouton sélectionné le désélectionne.
                onClick={() => setCloseType(closeType === ct ? null : ct)}
                aria-pressed={closeType === ct}
                className={`rounded-xl py-2.5 text-xs font-semibold transition ${
                  closeType === ct ? "bg-black text-white" : "bg-neutral-100 text-neutral-600"
                }`}
              >
                {ct}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* ── Psychologie et notes ── */}
      <Card className="space-y-4">
        <SectionTitle>Psychologie</SectionTitle>

        <div>
          <p className="mb-1.5 text-xs font-medium text-neutral-600">Émotion</p>
          <div className="flex flex-wrap gap-2">
            {EMOTIONS.map((e) => (
              <button
                key={e}
                type="button"
                onClick={() => setEmotion(e)}
                aria-pressed={emotion === e}
                className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                  emotion === e ? "bg-black text-white" : "bg-neutral-100 text-neutral-600"
                }`}
              >
                {EMOTION_LABELS[e]}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-neutral-700">Plan respecté ?</span>
          <button
            type="button"
            role="switch"
            aria-checked={planRespected}
            aria-label="Plan respecté"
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

        <Field label="Raison d'entrée" htmlFor="entryReason">
          <textarea
            id="entryReason"
            name="entryReason"
            rows={2}
            placeholder="Pourquoi as-tu pris ce trade ?"
            className={`${inputClass} resize-none`}
          />
        </Field>

        <Field label="Note post-trade" htmlFor="postTradeNote">
          <textarea
            id="postTradeNote"
            name="postTradeNote"
            rows={2}
            placeholder="Ce que tu retiens..."
            className={`${inputClass} resize-none`}
          />
        </Field>
      </Card>

      <div className="pb-6">
        <Button fullWidth type="submit">
          Enregistrer le trade
        </Button>
        <p className="mt-3 text-center text-xs text-neutral-400">
          La sauvegarde sera branchée à l&apos;étape 4
        </p>
      </div>
    </form>
  );
}
