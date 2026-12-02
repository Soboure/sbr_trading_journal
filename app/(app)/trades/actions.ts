"use server";

/**
 * Server Actions des trades (créer, modifier, supprimer).
 *
 * Les données arrivent dans un `FormData` (obligatoire pour envoyer un fichier) :
 *  - `data`             : tous les champs du formulaire, en JSON
 *  - `screenshot`       : la capture d'écran (optionnelle)
 *  - `removeScreenshot` : "1" pour supprimer la capture existante (modification)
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

/** Ce que renvoie `readTradeForm` : soit une erreur, soit des données prêtes pour Prisma. */
type ParsedTrade =
  | { error: string }
  | {
      error?: undefined;
      data: ReturnType<typeof toDbData>;
      newScreenshot: NewScreenshot | null;
      removeScreenshot: boolean;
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

  // 3. La capture d'écran (optionnelle) : taille, type annoncé, puis contenu réel
  let newScreenshot: NewScreenshot | null = null;
  const file = formData.get("screenshot");
  if (file instanceof File && file.size > 0) {
    const problem = checkScreenshotFile(file);
    if (problem) return { error: problem };

    const buffer = Buffer.from(await file.arrayBuffer());
    const ext = detectImageType(buffer);
    if (!ext) return { error: "Le fichier n'est pas une image valide (PNG, JPEG ou WebP)." };
    newScreenshot = { buffer, ext };
  }

  return {
    data: toDbData(parsed.data),
    newScreenshot,
    removeScreenshot: formData.get("removeScreenshot") === "1",
  };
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
  try {
    if (form.newScreenshot) {
      screenshotUrl = await screenshotStorage.save({ userId, ...form.newScreenshot });
    }
    const trade = await prisma.trade.create({ data: { ...form.data, screenshotUrl } });
    tradeId = trade.id;
  } catch (e) {
    // Si la base échoue après l'envoi de l'image, on ne laisse pas un fichier orphelin.
    if (screenshotUrl) await screenshotStorage.remove(screenshotUrl).catch(() => {});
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

  // Capture d'écran : remplacée, supprimée, ou conservée.
  let screenshotUrl = existing.screenshotUrl;
  let uploadedUrl: string | null = null;
  try {
    if (form.newScreenshot) {
      uploadedUrl = await screenshotStorage.save({ userId, ...form.newScreenshot });
      screenshotUrl = uploadedUrl;
    } else if (form.removeScreenshot) {
      screenshotUrl = null;
    }

    await prisma.trade.update({
      where: { id: existing.id },
      data: { ...form.data, screenshotUrl },
    });
  } catch (e) {
    if (uploadedUrl) await screenshotStorage.remove(uploadedUrl).catch(() => {});
    console.error("updateTradeAction", e);
    return { error: "Impossible d'enregistrer les modifications. Réessaie." };
  }

  // La base est à jour : on peut supprimer l'ancienne image si elle n'est plus utilisée.
  if (existing.screenshotUrl && existing.screenshotUrl !== screenshotUrl) {
    await screenshotStorage.remove(existing.screenshotUrl).catch(() => {});
  }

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
  if (existing.screenshotUrl) await screenshotStorage.remove(existing.screenshotUrl).catch(() => {});

  refreshPages();
  redirect("/trades");
}
