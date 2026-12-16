/**
 * Helpers de session.
 *
 * RÈGLE DE SÉCURITÉ : toute page ou Server Action qui lit ou modifie des données
 * doit appeler `requireUserId()` puis filtrer ses requêtes Prisma par ce `userId`.
 * Ainsi un utilisateur ne voit jamais les données d'un autre.
 */
import { cache } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

/**
 * Utilisateur connecté, vérifié EN BASE (ou null).
 *
 * Le cookie de session (JWT) reste valable 30 jours, même si l'utilisateur n'existe
 * plus dans la base (base réinitialisée, ancien compte de test…). Sans cette
 * vérification, la page s'affiche mais l'ajout d'un trade plante.
 * `cache()` : une seule requête par affichage de page, même si on l'appelle 10 fois.
 */
export const getCurrentUser = cache(async () => {
  const session = await auth();
  const id = session?.user?.id;
  if (!id) return null;
  return prisma.user.findUnique({ where: { id }, select: { id: true, name: true, email: true } });
});

/** Renvoie l'id de l'utilisateur connecté, ou redirige vers /login s'il ne l'est pas. */
export async function requireUserId(): Promise<string> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user.id;
}
