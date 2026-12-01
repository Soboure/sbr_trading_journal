/**
 * Helpers de session.
 *
 * RÈGLE DE SÉCURITÉ : toute page ou Server Action qui lit ou modifie des données
 * doit appeler `requireUserId()` puis filtrer ses requêtes Prisma par ce `userId`.
 * Ainsi un utilisateur ne voit jamais les données d'un autre.
 */
import { redirect } from "next/navigation";
import { auth } from "@/auth";

/** Renvoie l'id de l'utilisateur connecté, ou redirige vers /login s'il ne l'est pas. */
export async function requireUserId(): Promise<string> {
  const session = await auth();
  const id = session?.user?.id;
  if (!id) redirect("/login");
  return id;
}
