"use client";

/**
 * Formulaire de trade — sert à la CRÉATION (/trades/new) et à la MODIFICATION
 * (/trades/[id]/edit) : si la prop `trade` est fournie, on est en modification.
 *
 * Fonctionnement :
 *  - React Hook Form gère les champs ; `register()` relie un <input> au formulaire.
 *  - Les boutons (direction, émotion…) ne sont pas de vrais <input> : on lit leur valeur
 *    avec `useWatch()` et on l'écrit avec `setValue()`.
 *  - Le résultat en pips est calculé tout seul (lib/pips.ts) dès que l'entrée et le TP (ou le SL) sont connus.
 *  - Zod (lib/validations/trade.ts) valide dans le navigateur, puis le serveur revalide.
 *  - À l'envoi, on construit un FormData (JSON des champs + fichier) pour la Server Action.
 */
import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, inputClass } from "@/components/ui/field";
import { compressImage } from "@/lib/compress-image";
import { localInputToIso, toLocalInput } from "@/lib/date-utils";
import { formatPips } from "@/lib/format";
import { optionalNumber } from "@/lib/forms";
import { describePipDistances, suggestResultPips } from "@/lib/pips";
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
import { ScreenshotField } from "./screenshot-field";
import { createTradeAction, updateTradeAction } from "@/app/(app)/trades/actions";

type Option = { id: string; name: string };

type Props = {
  accounts: Option[];
  strategies: Option[];
  /** Fourni en modification. `values.openedAt` / `closedAt` sont des dates ISO. */
  trade?: { id: string; screenshotUrl: string | null; postScreenshotUrl: string | null; values: TradeInput };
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

  // Photo AVANT (prise du trade) et photo APRÈS (résultat) — la zone d'ajout est dans ./screenshot-field.tsx
  const [file, setFile] = useState<File | null>(null);
  const [removeExisting, setRemoveExisting] = useState(false);
  const [postFile, setPostFile] = useState<File | null>(null);
  const [removePostExisting, setRemovePostExisting] = useState(false);

  // Résultat en pips : "auto" = calculé par l'application, sinon saisi à la main par l'utilisateur.
  // En modification d'un trade qui a déjà des pips enregistrés, on ne les écrase pas.
  const [pipsAuto, setPipsAuto] = useState(trade?.values.resultPips === undefined);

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
          strategyId: trade.values.strategyId || "",
          openedAt: toLocalInput(trade.values.openedAt),
          closedAt: trade.values.closedAt ? toLocalInput(trade.values.closedAt) : undefined,
        }
      : {
          tradingAccountId: accounts[0]?.id ?? "",
          strategyId: "", // "" = aucune stratégie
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

  // Les champs dont dépend le calcul des pips.
  const [pair, entryPrice, stopLoss, takeProfit] = useWatch({
    control,
    name: ["pair", "entryPrice", "stopLoss", "takeProfit"],
  });
  const pipInputs = { pair: pair ?? "", direction, entryPrice, stopLoss, takeProfit, closeType };
  const suggestedPips = suggestResultPips(pipInputs);
  const pipDistances = describePipDistances(pipInputs);

  // Dès qu'une suggestion existe (et tant que l'utilisateur n'a pas saisi les pips lui-même), on la recopie dans le champ.
  useEffect(() => {
    if (isClosed && pipsAuto) setValue("resultPips", suggestedPips ?? undefined);
  }, [isClosed, pipsAuto, suggestedPips, setValue]);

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
    if (removeExisting && !file) formData.set("removeScreenshot", "1");
    if (removePostExisting && !postFile) formData.set("removePostScreenshot", "1");

    startTransition(async () => {
      // Les photos lourdes (fréquent sur téléphone) sont allégées avant l'envoi.
      try {
        if (file) formData.set("screenshot", await compressImage(file));
        if (postFile) formData.set("postScreenshot", await compressImage(postFile));
      } catch {
        setServerError("Impossible de préparer une des photos. Essaie avec une autre image.");
        return;
      }

      try {
        // En cas de succès la Server Action redirige : on ne reçoit une réponse qu'en cas d'erreur.
        const result = trade
          ? await updateTradeAction(trade.id, formData)
          : await createTradeAction(formData);
        if (result.error) setServerError(result.error);
      } catch (e) {
        unstable_rethrow(e); // la redirection de Next.js passe par une erreur : on la laisse passer
        // Connexion coupée, envoi refusé… : un message, plutôt qu'une page qui plante.
        console.error("Enregistrement du trade", e);
        setServerError("L'enregistrement a échoué. Vérifie ta connexion et réessaie.");
      }
    });
  };

  const hasErrors = Object.keys(errors).length > 0;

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
            {/* Chaque utilisateur crée ses propres stratégies : l'option vide = aucune. */}
            <option value="">Aucune stratégie</option>
            {strategies.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
          {strategies.length === 0 && (
            <Link href="/settings/strategies" className="mt-1 inline-block text-xs text-neutral-500 underline hover:text-neutral-900">
              Créer ma première stratégie
            </Link>
          )}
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

      {/* ── 5. Photos et notes ── */}
      <Section title="Photos et notes" className="order-5">
        <ScreenshotField
          title="Photo avant le trade"
          hint="Le graphique au moment où tu prends le trade."
          file={file}
          onFileChange={setFile}
          existingUrl={trade?.screenshotUrl ?? null}
          removeExisting={removeExisting}
          onRemoveExistingChange={setRemoveExisting}
        />

        <Field label="Raison d'entrée" htmlFor="entryReason" error={errors.entryReason?.message}>
          <textarea
            id="entryReason"
            rows={3}
            placeholder="Pourquoi as-tu pris ce trade ?"
            className={`${inputClass} resize-none`}
            {...register("entryReason")}
          />
        </Field>

        <ScreenshotField
          title="Photo après le trade"
          hint="Le graphique une fois le trade terminé, pour voir le résultat. Tu peux l'ajouter plus tard avec « Modifier »."
          file={postFile}
          onFileChange={setPostFile}
          existingUrl={trade?.postScreenshotUrl ?? null}
          removeExisting={removePostExisting}
          onRemoveExistingChange={setRemovePostExisting}
        />

        <Field label="Note post-trade" htmlFor="postTradeNote" error={errors.postTradeNote?.message}>
          <textarea
            id="postTradeNote"
            rows={3}
            placeholder="Ce que tu retiens de ce trade..."
            className={`${inputClass} resize-none`}
            {...register("postTradeNote")}
          />
        </Field>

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

        {/* Distances calculées en direct dès que l'entrée et le TP (ou le SL) sont saisis */}
        {pipDistances && (
          <p className="rounded-xl bg-neutral-100 px-3 py-2 text-xs text-neutral-700" aria-live="polite">
            {pipDistances.tpPips !== null && (
              <span className="font-medium text-emerald-700">TP : {formatPips(pipDistances.tpPips)} pips</span>
            )}
            {pipDistances.tpPips !== null && pipDistances.slPips !== null && " · "}
            {pipDistances.slPips !== null && (
              <span className="font-medium text-red-700">SL : {formatPips(pipDistances.slPips)} pips</span>
            )}
            <span className="text-neutral-500"> (1 pip = {pipDistances.pipSize.toLocaleString("fr-FR", { maximumFractionDigits: 4 })})</span>
          </p>
        )}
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
                  // Si l'utilisateur tape lui-même une valeur, on arrête de la recalculer.
                  {...register("resultPips", { setValueAs: optionalNumber, onChange: () => setPipsAuto(false) })}
                />
              </Field>
            </div>

            {/* État du calcul automatique des pips */}
            <p className="-mt-1 text-xs text-neutral-500" aria-live="polite">
              {pipsAuto ? (
                suggestedPips !== null ? (
                  "Pips calculés automatiquement à partir de l'entrée et du TP (ou du SL). Vous pouvez les modifier."
                ) : closeType === "PARTIAL" ? (
                  "Clôture partielle : saisissez les pips obtenus."
                ) : (
                  "Renseignez le prix d'entrée et le Take Profit (ou le Stop Loss) : les pips se calculent tout seuls."
                )
              ) : (
                <>
                  Pips saisis manuellement.{" "}
                  <button type="button" className="font-semibold text-neutral-900 underline" onClick={() => setPipsAuto(true)}>
                    Recalculer automatiquement
                  </button>
                </>
              )}
            </p>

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
