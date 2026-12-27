"use server";

/**
 * Server Actions des trades (créer, modifier, supprimer).
 *
 * Les données arrivent dans un `FormData` (obligatoire pour envoyer un fichier) :
 *  - `data`             : tous les champs du formulaire, en JSON
 *  - `screenshot`       : la photo AVANT, le setup à la prise du trade (optionnelle)
 *  - `postScreenshot`   : la photo APRÈS, le résultat du trade (optionnelle)
 *  - `removeScreenshot` / `removePostScreenshot` : "1" pour supprimer la photo existante (modification)
 *
 * Mêmes règles de sécurité que partout :
 *  1. `requireUserId()` — qui est connecté ?
 *  2. validation Zod de TOUT ce qui vient du navigateur, fichier compris ;
 *  3. vérification que le compte, la stratégie et le trade appartiennent bien à l'utilisateur.
 */
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/session";
import { getTradeForUser } from "@/lib/queries/trades";
import { screenshotStorage } from "@/lib/storage";
import { computeRiskReward } from "@/lib/trade-metrics";
import { idSchema } from "@/lib/validations/common";
import { tradeSchema } from "@/lib/validations/trade";
import { checkScreenshotFile, detectImageType, type ScreenshotExt } from "@/lib/screenshot";
import type { ActionResult } from "@/lib/action-result";

type NewScreenshot = { buffer: Buffer; ext: ScreenshotExt };

/** Ce que l'utilisateur veut faire d'une photo : en envoyer une nouvelle, la retirer, ou ne rien changer. */
type ScreenshotChange = { file: NewScreenshot | null; remove: boolean };

/** Ce que renvoie `readTradeForm` : soit une erreur, soit des données prêtes pour Prisma. */
type ParsedTrade =
  | { error: string }
  | {
      error?: undefined;
      data: ReturnType<typeof toDbData>;
      before: ScreenshotChange;
      after: ScreenshotChange;
    };

/** Transforme les données validées en champs de la table Trade (null au lieu de undefined). */
function toDbData(t: ReturnType<typeof tradeSchema.parse>) {
  const isClosed = t.closedAt !== undefined;
  return {
    tradingAccountId: t.tradingAccountId,
    strategyId: t.strategyId || null,
    pair: t.pair,
    direction: t.direction,
    timeframe: t.timeframe,
    session: t.session,
    openedAt: new Date(t.openedAt),
    entryPrice: t.entryPrice,
    stopLoss: t.stopLoss ?? null,
    takeProfit: t.takeProfit ?? null,
    lotSize: t.lotSize,
    riskAmount: t.riskAmount,
    riskPercent: t.riskPercent ?? null,
    // Si le ratio n'est pas saisi, on le calcule à partir de l'entrée, du SL et du TP.
    riskReward: t.riskReward ?? computeRiskReward(t.entryPrice, t.stopLoss, t.takeProfit),
    // Résultat : uniquement si le trade est clôturé, sinon tout reste vide.
    closedAt: isClosed ? new Date(t.closedAt!) : null,
    resultPips: isClosed ? (t.resultPips ?? null) : null,
    profit: isClosed ? (t.profit ?? null) : null,
    closeType: isClosed ? (t.closeType ?? null) : null,
    emotion: t.emotion,
    planRespected: t.planRespected,
    entryReason: t.entryReason || null,
    postTradeNote: t.postTradeNote || null,
  };
}

/** Lit, valide et vérifie tout ce que contient le formulaire. */
async function readTradeForm(userId: string, formData: FormData): Promise<ParsedTrade> {
  // 1. Les champs (JSON)
  const raw = formData.get("data");
  if (typeof raw !== "string") return { error: "Formulaire invalide." };

  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return { error: "Formulaire invalide." };
  }

  const parsed = tradeSchema.safeParse(json);
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  // 2. Le compte et la stratégie doivent appartenir à l'utilisateur
  //    (sinon on pourrait rattacher un trade au compte de quelqu'un d'autre).
  const account = await prisma.tradingAccount.findFirst({
    where: { id: parsed.data.tradingAccountId, userId },
    select: { id: true },
  });
  if (!account) return { error: "Compte introuvable." };

  if (parsed.data.strategyId) {
    const strategy = await prisma.strategy.findFirst({
      where: { id: parsed.data.strategyId, userId },
      select: { id: true },
    });
    if (!strategy) return { error: "Stratégie introuvable." };
  }

  // 3. Les deux photos (optionnelles)
  const before = await readScreenshot(formData.get("screenshot"));
  if (before.error !== undefined) return { error: `Photo avant le trade : ${before.error}` };
  const after = await readScreenshot(formData.get("postScreenshot"));
  if (after.error !== undefined) return { error: `Photo après le trade : ${after.error}` };

  return {
    data: toDbData(parsed.data),
    before: { file: before.file, remove: formData.get("removeScreenshot") === "1" },
    after: { file: after.file, remove: formData.get("removePostScreenshot") === "1" },
  };
}

/** Vérifie une photo envoyée : taille, type annoncé, puis contenu réel. `file: null` = pas de photo. */
async function readScreenshot(
  value: FormDataEntryValue | null,
): Promise<{ error: string } | { error?: undefined; file: NewScreenshot | null }> {
  if (!(value instanceof File) || value.size === 0) return { file: null };

  const problem = checkScreenshotFile(value);
  if (problem) return { error: problem };

  const buffer = Buffer.from(await value.arrayBuffer());
  const ext = detectImageType(buffer);
  if (!ext) return { error: "Le fichier n'est pas une image valide (PNG, JPEG ou WebP)." };
  return { file: { buffer, ext } };
}

/** Supprime des photos du stockage, sans jamais faire échouer l'action. */
async function removeScreenshots(urls: (string | null)[]) {
  await Promise.all(urls.map((url) => (url ? screenshotStorage.remove(url).catch(() => {}) : null)));
}

function refreshPages(tradeId?: string) {
  revalidatePath("/trades");
  revalidatePath("/dashboard");
  if (tradeId) revalidatePath(`/trades/${tradeId}`);
}

export async function createTradeAction(formData: FormData): Promise<ActionResult> {
  const userId = await requireUserId();

  const form = await readTradeForm(userId, formData);
  if (form.error !== undefined) return { error: form.error };

  let tradeId: string;
  let screenshotUrl: string | null = null;
  let postScreenshotUrl: string | null = null;
  try {
    if (form.before.file) screenshotUrl = await screenshotStorage.save({ userId, ...form.before.file });
    if (form.after.file) postScreenshotUrl = await screenshotStorage.save({ userId, ...form.after.file });
    const trade = await prisma.trade.create({ data: { ...form.data, screenshotUrl, postScreenshotUrl } });
    tradeId = trade.id;
  } catch (e) {
    // Si quelque chose échoue après l'envoi d'une photo, on ne laisse pas de fichier orphelin.
    await removeScreenshots([screenshotUrl, postScreenshotUrl]);
    console.error("createTradeAction", e);
    return { error: "Impossible d'enregistrer le trade. Réessaie." };
  }

  refreshPages();
  redirect(`/trades/${tradeId}`);
}

export async function updateTradeAction(id: unknown, formData: FormData): Promise<ActionResult> {
  const userId = await requireUserId();

  const parsedId = idSchema.safeParse(id);
  if (!parsedId.success) return { error: "Trade introuvable." };

  // Le trade doit appartenir à l'utilisateur (sinon : "introuvable", sans autre détail).
  const existing = await getTradeForUser(userId, parsedId.data);
  if (!existing) return { error: "Trade introuvable." };

  const form = await readTradeForm(userId, formData);
  if (form.error !== undefined) return { error: form.error };

  // Chaque photo est remplacée, supprimée, ou conservée.
  let screenshotUrl = form.before.remove ? null : existing.screenshotUrl;
  let postScreenshotUrl = form.after.remove ? null : existing.postScreenshotUrl;
  const uploaded: string[] = [];
  try {
    if (form.before.file) {
      screenshotUrl = await screenshotStorage.save({ userId, ...form.before.file });
      uploaded.push(screenshotUrl);
    }
    if (form.after.file) {
      postScreenshotUrl = await screenshotStorage.save({ userId, ...form.after.file });
      uploaded.push(postScreenshotUrl);
    }

    await prisma.trade.update({
      where: { id: existing.id },
      data: { ...form.data, screenshotUrl, postScreenshotUrl },
    });
  } catch (e) {
    await removeScreenshots(uploaded);
    console.error("updateTradeAction", e);
    return { error: "Impossible d'enregistrer les modifications. Réessaie." };
  }

  // La base est à jour : on peut supprimer les anciennes photos qui ne sont plus utilisées.
  await removeScreenshots([
    existing.screenshotUrl !== screenshotUrl ? existing.screenshotUrl : null,
    existing.postScreenshotUrl !== postScreenshotUrl ? existing.postScreenshotUrl : null,
  ]);

  refreshPages(existing.id);
  redirect(`/trades/${existing.id}`);
}

export async function deleteTradeAction(id: unknown): Promise<ActionResult> {
  const userId = await requireUserId();

  const parsedId = idSchema.safeParse(id);
  if (!parsedId.success) return { error: "Trade introuvable." };

  const existing = await getTradeForUser(userId, parsedId.data);
  if (!existing) return { error: "Trade introuvable." };

  await prisma.trade.delete({ where: { id: existing.id } });
  await removeScreenshots([existing.screenshotUrl, existing.postScreenshotUrl]);

  refreshPages();
  redirect("/trades");
}
