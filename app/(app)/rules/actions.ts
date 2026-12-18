"use server";

/**
 * Server Actions des règles de trading (ajouter, modifier, supprimer).
 * Mêmes règles de sécurité que partout : session obligatoire, validation Zod,
 * et chaque requête filtrée par `userId` (un trader ne voit et ne touche que SES règles).
 */
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/session";
import { idSchema } from "@/lib/validations/common";
import { ruleSchema } from "@/lib/validations/rule";
import type { ActionResult } from "@/lib/action-result";

const NOT_FOUND = "Règle introuvable.";

export async function createRuleAction(input: unknown): Promise<ActionResult> {
  const userId = await requireUserId();

  const parsed = ruleSchema.safeParse({ text: input });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  await prisma.rule.create({ data: { text: parsed.data.text, userId } });

  revalidatePath("/rules");
  return {};
}

export async function updateRuleAction(id: unknown, input: unknown): Promise<ActionResult> {
  const userId = await requireUserId();

  const parsedId = idSchema.safeParse(id);
  const parsed = ruleSchema.safeParse({ text: input });
  if (!parsedId.success) return { error: NOT_FOUND };
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const { count } = await prisma.rule.updateMany({
    where: { id: parsedId.data, userId },
    data: { text: parsed.data.text },
  });
  if (count === 0) return { error: NOT_FOUND };

  revalidatePath("/rules");
  return {};
}

export async function deleteRuleAction(id: unknown): Promise<ActionResult> {
  const userId = await requireUserId();

  const parsedId = idSchema.safeParse(id);
  if (!parsedId.success) return { error: NOT_FOUND };

  const { count } = await prisma.rule.deleteMany({
    where: { id: parsedId.data, userId },
  });
  if (count === 0) return { error: NOT_FOUND };

  revalidatePath("/rules");
  return {};
}
