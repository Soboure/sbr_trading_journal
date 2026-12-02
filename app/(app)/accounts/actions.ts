"use server";

/**
 * Server Actions des comptes de trading (créer, modifier, supprimer).
 *
 * Les 3 règles appliquées à CHAQUE action :
 *  1. `requireUserId()` : on sait qui est connecté (sinon redirection vers /login).
 *  2. Validation Zod : on ne fait jamais confiance aux données du navigateur.
 *  3. Filtre par `userId` dans la requête : impossible de toucher le compte d'un autre.
 *     On utilise `updateMany` / `deleteMany` avec `where: { id, userId }` : si le compte
 *     n'appartient pas à l'utilisateur, `count` vaut 0 et rien n'est modifié.
 */
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/session";
import { accountSchema } from "@/lib/validations/account";
import { idSchema } from "@/lib/validations/common";
import type { ActionResult } from "@/lib/action-result";

/** Pages à rafraîchir après un changement de comptes. */
function refreshPages() {
  revalidatePath("/accounts");
  revalidatePath("/trades/new");
  revalidatePath("/dashboard");
}

export async function createAccountAction(input: unknown): Promise<ActionResult> {
  const userId = await requireUserId();

  const parsed = accountSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  // `userId` vient de la session, jamais du formulaire.
  await prisma.tradingAccount.create({ data: { ...parsed.data, userId } });

  refreshPages();
  return {};
}

export async function updateAccountAction(id: unknown, input: unknown): Promise<ActionResult> {
  const userId = await requireUserId();

  const parsedId = idSchema.safeParse(id);
  const parsed = accountSchema.safeParse(input);
  if (!parsedId.success) return { error: "Compte introuvable." };
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const { count } = await prisma.tradingAccount.updateMany({
    where: { id: parsedId.data, userId },
    data: parsed.data,
  });
  if (count === 0) return { error: "Compte introuvable." };

  refreshPages();
  return {};
}

export async function deleteAccountAction(id: unknown): Promise<ActionResult> {
  const userId = await requireUserId();

  const parsedId = idSchema.safeParse(id);
  if (!parsedId.success) return { error: "Compte introuvable." };

  // Les trades du compte sont supprimés avec lui (onDelete: Cascade dans le schéma).
  const { count } = await prisma.tradingAccount.deleteMany({
    where: { id: parsedId.data, userId },
  });
  if (count === 0) return { error: "Compte introuvable." };

  refreshPages();
  return {};
}
