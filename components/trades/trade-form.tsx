"use client";

/**
 * Formulaire de trade — sert à la CRÉATION (/trades/new) et à la MODIFICATION
 * (/trades/[id]/edit) : si la prop `trade` est fournie, on est en modification.
 *
 * Fonctionnement :
 *  - React Hook Form gère les champs ; `register()` relie un <input> au formulaire.
 *  - Les boutons (direction, émotion…) ne sont pas de vrais <input> : on lit leur valeur
 *    avec `useWatch()` et on l'écrit avec `setValue()`.
 *  - Zod (lib/validations/trade.ts) valide dans le navigateur, puis le serveur revalide.
 *  - À l'envoi, on construit un FormData (JSON des champs + fichier) pour la Server Action.
 */
import { useEffect, useMemo, useState, useTransition } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, inputClass } from "@/components/ui/field";
import { localInputToIso, toLocalInput } from "@/lib/date-utils";
import { optionalNumber } from "@/lib/forms";
import { checkScreenshotFile, SCREENSHOT_ACCEPT } from "@/lib/screenshot";
import {
  CLOSE_TYPES,
  DIRECTIONS,
  EMOTIONS,
  EMOTION_LABELS,
  SESSIONS,
  SESSION_LABELS,
  TIMEFRAMES,
} from "@/lib/trade-options";
import { tradeSchema, type TradeInput } from "@/lib/validations/trade";
import { createTradeAction, updateTradeAction } from "@/app/(app)/trades/actions";

type Option = { id: string; name: string };

type Props = {
  accounts: Option[];
  strategies: Option[];
  /** Fourni en modification. `values.openedAt` / `closedAt` sont des dates ISO. */
  trade?: { id: string; screenshotUrl: string | null; values: TradeInput };
};

/** Une section du formulaire : une carte avec un titre. */
function Section({
  title,
  children,
  className = "",
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Card className={`space-y-4 ${className}`}>
      <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">{title}</p>
      {children}
    </Card>
  );
}

export function TradeForm({ accounts, strategies, trade }: Props) {
  const [serverError, setServerError] = useState<string>();
  const [pending, startTransition] = useTransition();

  // Un trade est "clôturé" s'il a une date de clôture. L'interrupteur affiche/masque la section résultat.
  const [isClosed, setIsClosed] = useState(trade?.values.closedAt !== undefined);

  // Capture d'écran
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string>();
  const [removeExisting, setRemoveExisting] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<TradeInput>({
    resolver: zodResolver(tradeSchema),
    defaultValues: trade
      ? {
          ...trade.values,
          openedAt: toLocalInput(trade.values.openedAt),
          closedAt: trade.values.closedAt ? toLocalInput(trade.values.closedAt) : undefined,
        }
      : {
          tradingAccountId: accounts[0]?.id ?? "",
          strategyId: "",
          pair: "",
          direction: "BUY",
          timeframe: "H1",
          session: "LONDON",
          openedAt: toLocalInput(new Date()),
          emotion: "CALM",
          planRespected: true,
        },
  });

  // Valeurs des boutons : `useWatch` re-rend le formulaire quand elles changent.
  const [direction, closeType, emotion, planRespected] = useWatch({
    control,
    name: ["direction", "closeType", "emotion", "planRespected"],
  });

  // Aperçu de l'image choisie (l'URL temporaire est libérée quand on la remplace).
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  function toggleClosed(next: boolean) {
    setIsClosed(next);
    if (next) {
      setValue("closedAt", toLocalInput(new Date()));
    } else {
      // Trade ouvert : on vide tous les champs du résultat.
      setValue("closedAt", undefined);
      setValue("profit", undefined);
      setValue("resultPips", undefined);
      setValue("closeType", undefined);
    }
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const picked = e.target.files?.[0] ?? null;
    if (!picked) {
      setFile(null);
      setFileError(undefined);
      return;
    }
    const problem = checkScreenshotFile(picked);
    if (problem) {
      setFile(null);
      setFileError(problem);
      e.target.value = ""; // on vide le champ pour pouvoir re-choisir
      return;
    }
    setFileError(undefined);
    setFile(picked);
  }

  const onSubmit = (values: TradeInput) => {
    setServerError(undefined);

    // Le champ datetime-local n'a pas de fuseau : on envoie des dates ISO (UTC) au serveur.
    const payload = {
      ...values,
      openedAt: localInputToIso(values.openedAt),
      closedAt: isClosed && values.closedAt ? localInputToIso(values.closedAt) : undefined,
    };

    const formData = new FormData();
    formData.set("data", JSON.stringify(payload));
    if (file) formData.set("screenshot", file);
    if (removeExisting && !file) formData.set("removeScreenshot", "1");

    startTransition(async () => {
      // En cas de succès la Server Action redirige : on ne reçoit une réponse qu'en cas d'erreur.
      const result = trade
        ? await updateTradeAction(trade.id, formData)
        : await createTradeAction(formData);
      if (result.error) setServerError(result.error);
    });
  };

  const hasErrors = Object.keys(errors).length > 0;
  const existingScreenshot = trade?.screenshotUrl && !removeExisting && !file ? trade.screenshotUrl : null;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5 lg:grid lg:grid-cols-2 lg:items-start">
      {/* Mise en page : 1 colonne sur mobile (ordre des numéros), 2 colonnes sur grand écran.
          Les blocs "contents" disparaissent du rendu mobile et deviennent des colonnes à partir de lg. */}
      <div className="contents lg:block lg:space-y-5">
{/* ── 1. Setup ── */}
      <Section title="Setup" className="order-1">
        <Field label="Compte" htmlFor="tradingAccountId" error={errors.tradingAccountId?.message}>
          <select id="tradingAccountId" className={inputClass} {...register("tradingAccountId")}>
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Stratégie" htmlFor="strategyId">
          <select id="strategyId" className={inputClass} {...register("strategyId")}>
            <option value="">— Aucune —</option>
            {strategies.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Paire / actif" htmlFor="pair" error={errors.pair?.message}>
          <input
            id="pair"
            placeholder="EURUSD, XAUUSD, Volatility 25 Index..."
            className={inputClass}
            {...register("pair")}
          />
        </Field>

        <div>
          <p className="mb-1.5 text-xs font-medium text-neutral-600">Direction</p>
          <div className="grid grid-cols-2 gap-2">
            {DIRECTIONS.map((d) => (
              <button
                key={d}
                type="button"
                aria-pressed={direction === d}
                onClick={() => setValue("direction", d)}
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
          <Field label="Timeframe" htmlFor="timeframe">
            <select id="timeframe" className={inputClass} {...register("timeframe")}>
              {TIMEFRAMES.map((tf) => (
                <option key={tf} value={tf}>
                  {tf}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Session" htmlFor="session">
            <select id="session" className={inputClass} {...register("session")}>
              {SESSIONS.map((s) => (
                <option key={s} value={s}>
                  {SESSION_LABELS[s]}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <Field label="Ouvert le" htmlFor="openedAt" error={errors.openedAt?.message}>
          <input id="openedAt" type="datetime-local" className={inputClass} {...register("openedAt")} />
        </Field>
      </Section>

      {/* ── 5. Notes et capture d'écran ── */}
      <Section title="Notes et capture d'écran" className="order-5">
        <Field label="Raison d'entrée" htmlFor="entryReason" error={errors.entryReason?.message}>
          <textarea
            id="entryReason"
            rows={3}
            placeholder="Pourquoi as-tu pris ce trade ?"
            className={`${inputClass} resize-none`}
            {...register("entryReason")}
          />
        </Field>

        <Field label="Note post-trade" htmlFor="postTradeNote" error={errors.postTradeNote?.message}>
          <textarea
            id="postTradeNote"
            rows={3}
            placeholder="Ce que tu retiens de ce trade..."
            className={`${inputClass} resize-none`}
            {...register("postTradeNote")}
          />
        </Field>

        <div className="space-y-2">
          <p className="text-xs font-medium text-neutral-600">Capture d&apos;écran (PNG, JPEG ou WebP, 5 Mo max)</p>

          {existingScreenshot && (
            <div className="space-y-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={existingScreenshot} alt="Capture actuelle" className="w-full rounded-xl border border-neutral-200" />
              <Button type="button" size="sm" variant="secondary" onClick={() => setRemoveExisting(true)}>
                Retirer cette image
              </Button>
            </div>
          )}

          {removeExisting && !file && (
            <p className="text-xs text-neutral-500">
              L&apos;image actuelle sera supprimée à l&apos;enregistrement.{" "}
              <button type="button" className="font-medium underline" onClick={() => setRemoveExisting(false)}>
                Annuler
              </button>
            </p>
          )}

          <input
            type="file"
            accept={SCREENSHOT_ACCEPT}
            onChange={handleFileChange}
            aria-label="Capture d'écran"
            className="block w-full text-sm text-neutral-600 file:mr-3 file:rounded-lg file:border-0 file:bg-neutral-100 file:px-3 file:py-2 file:text-sm file:font-medium file:text-neutral-700"
          />
          {fileError && <p className="text-xs text-red-600">{fileError}</p>}

          {preview && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="Aperçu de la nouvelle capture" className="w-full rounded-xl border border-neutral-200" />
          )}
        </div>
      </Section>
      </div>

      <div className="contents lg:block lg:space-y-5">
      {/* ── 2. Exécution ── */}
      <Section title="Exécution" className="order-2">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Prix d'entrée" htmlFor="entryPrice" error={errors.entryPrice?.message}>
            <input
              id="entryPrice"
              type="number"
              step="any"
              inputMode="decimal"
              className={inputClass}
              // valueAsNumber : on récupère un nombre, pas un texte.
              {...register("entryPrice", { valueAsNumber: true })}
            />
          </Field>
          <Field label="Taille de lot" htmlFor="lotSize" error={errors.lotSize?.message}>
            <input
              id="lotSize"
              type="number"
              step="any"
              inputMode="decimal"
              className={inputClass}
              {...register("lotSize", { valueAsNumber: true })}
            />
          </Field>
          <Field label="Stop Loss" htmlFor="stopLoss" error={errors.stopLoss?.message}>
            <input
              id="stopLoss"
              type="number"
              step="any"
              inputMode="decimal"
              className={inputClass}
              // setValueAs : un champ laissé vide donne `undefined` (champ optionnel).
              {...register("stopLoss", { setValueAs: optionalNumber })}
            />
          </Field>
          <Field label="Take Profit" htmlFor="takeProfit" error={errors.takeProfit?.message}>
            <input
              id="takeProfit"
              type="number"
              step="any"
              inputMode="decimal"
              className={inputClass}
              {...register("takeProfit", { setValueAs: optionalNumber })}
            />
          </Field>
          <Field label="Risque ($)" htmlFor="riskAmount" error={errors.riskAmount?.message}>
            <input
              id="riskAmount"
              type="number"
              step="any"
              inputMode="decimal"
              className={inputClass}
              {...register("riskAmount", { valueAsNumber: true })}
            />
          </Field>
          <Field label="Risque (%)" htmlFor="riskPercent" error={errors.riskPercent?.message}>
            <input
              id="riskPercent"
              type="number"
              step="any"
              inputMode="decimal"
              className={inputClass}
              {...register("riskPercent", { setValueAs: optionalNumber })}
            />
          </Field>
        </div>

        <Field label="Ratio R:R (calculé si vide)" htmlFor="riskReward" error={errors.riskReward?.message}>
          <input
            id="riskReward"
            type="number"
            step="any"
            inputMode="decimal"
            placeholder="Ex. 2"
            className={inputClass}
            {...register("riskReward", { setValueAs: optionalNumber })}
          />
        </Field>
      </Section>

      {/* ── 3. Résultat ── */}
      <Section title="Résultat" className="order-3">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-neutral-700">Trade clôturé ?</span>
          <button
            type="button"
            role="switch"
            aria-checked={isClosed}
            aria-label="Trade clôturé"
            onClick={() => toggleClosed(!isClosed)}
            className={`relative h-7 w-12 rounded-full transition ${isClosed ? "bg-black" : "bg-neutral-300"}`}
          >
            <span
              className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition ${
                isClosed ? "left-5" : "left-0.5"
              }`}
            />
          </button>
        </div>

        {isClosed ? (
          <>
            <Field label="Clôturé le" htmlFor="closedAt" error={errors.closedAt?.message}>
              <input id="closedAt" type="datetime-local" className={inputClass} {...register("closedAt")} />
            </Field>

            <div className="grid grid-cols-2 gap-3">
              <Field label="Gain / Perte ($)" htmlFor="profit" error={errors.profit?.message}>
                <input
                  id="profit"
                  type="number"
                  step="any"
                  inputMode="decimal"
                  placeholder="+120 ou -45"
                  className={inputClass}
                  {...register("profit", { setValueAs: optionalNumber })}
                />
              </Field>
              <Field label="Résultat (pips)" htmlFor="resultPips" error={errors.resultPips?.message}>
                <input
                  id="resultPips"
                  type="number"
                  step="any"
                  inputMode="decimal"
                  className={inputClass}
                  {...register("resultPips", { setValueAs: optionalNumber })}
                />
              </Field>
            </div>

            <div>
              <p className="mb-1.5 text-xs font-medium text-neutral-600">Type de clôture</p>
              <div className="grid grid-cols-4 gap-2">
                {CLOSE_TYPES.map((ct) => (
                  <button
                    key={ct}
                    type="button"
                    aria-pressed={closeType === ct}
                    onClick={() => setValue("closeType", ct, { shouldValidate: true })}
                    className={`rounded-xl py-2.5 text-xs font-semibold transition ${
                      closeType === ct ? "bg-black text-white" : "bg-neutral-100 text-neutral-600"
                    }`}
                  >
                    {ct}
                  </button>
                ))}
              </div>
              {errors.closeType && <p className="mt-1 text-xs text-red-600">{errors.closeType.message}</p>}
            </div>
          </>
        ) : (
          <p className="text-xs text-neutral-400">
            Trade encore ouvert : tu pourras ajouter le résultat plus tard en le modifiant.
          </p>
        )}
      </Section>

      {/* ── 4. Psychologie ── */}
      <Section title="Psychologie" className="order-4">
        <div>
          <p className="mb-1.5 text-xs font-medium text-neutral-600">Émotion</p>
          <div className="flex flex-wrap gap-2">
            {EMOTIONS.map((e) => (
              <button
                key={e}
                type="button"
                aria-pressed={emotion === e}
                onClick={() => setValue("emotion", e)}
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
            onClick={() => setValue("planRespected", !planRespected)}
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
      </Section>
      </div>

      {/* ── Envoi ── */}
      <div className="order-6 mx-auto w-full max-w-md space-y-3 pb-6 lg:col-span-2">
        {hasErrors && <p className="text-center text-sm text-red-600">Corrige les champs en rouge pour continuer.</p>}
        {serverError && <p className="text-center text-sm text-red-600">{serverError}</p>}
        <Button type="submit" fullWidth disabled={pending}>
          {pending ? "Enregistrement…" : trade ? "Enregistrer les modifications" : "Enregistrer le trade"}
        </Button>
      </div>
    </form>
  );
}
