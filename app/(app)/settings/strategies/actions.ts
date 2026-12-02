"use server";

/**
 * Server Actions des stratégies (créer, renommer, supprimer).
 * Mêmes règles que pour les comptes : session, validation Zod, filtre par `userId`.
 */
import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/session";
import { idSchema } from "@/lib/validations/common";
import { strategySchema } from "@/lib/validations/strategy";
import type { ActionResult } from "@/lib/action-result";

const DUPLICATE_ERROR = "Une stratégie porte déjà ce nom.";

function refreshPages() {
  revalidatePath("/settings/strategies");
  revalidatePath("/trades/new");
  revalidatePath("/dashboard");
}

/** P2002 = contrainte d'unicité violée (@@unique([userId, name]) du schéma). */
function isDuplicate(e: unknown) {
  return e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002";
}

export async function createStrategyAction(input: unknown): Promise<ActionResult> {
  const userId = await requireUserId();

  const parsed = strategySchema.safeParse({ name: input });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  try {
    await prisma.strategy.create({ data: { name: parsed.data.name, userId } });
  } catch (e) {
    if (isDuplicate(e)) return { error: DUPLICATE_ERROR };
    throw e;
  }

  refreshPages();
  return {};
}

export async function renameStrategyAction(id: unknown, input: unknown): Promise<ActionResult> {
  const userId = await requireUserId();

  const parsedId = idSchema.safeParse(id);
  const parsed = strategySchema.safeParse({ name: input });
  if (!parsedId.success) return { error: "Stratégie introuvable." };
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  try {
    const { count } = await prisma.strategy.updateMany({
      where: { id: parsedId.data, userId },
      data: { name: parsed.data.name },
    });
    if (count === 0) return { error: "Stratégie introuvable." };
  } catch (e) {
    if (isDuplicate(e)) return { error: DUPLICATE_ERROR };
    throw e;
  }

  refreshPages();
  return {};
}

export async function deleteStrategyAction(id: unknown): Promise<ActionResult> {
  const userId = await requireUserId();

  const parsedId = idSchema.safeParse(id);
  if (!parsedId.success) return { error: "Stratégie introuvable." };

  // Les trades liés ne sont PAS supprimés : leur stratégie passe à "aucune"
  // (onDelete: SetNull dans le schéma).
  const { count } = await prisma.strategy.deleteMany({
    where: { id: parsedId.data, userId },
  });
  if (count === 0) return { error: "Stratégie introuvable." };

  refreshPages();
  return {};
}
