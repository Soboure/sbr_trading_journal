/**
 * Client Prisma unique pour toute l'application.
 *
 * En développement, Next.js recharge les fichiers à chaque modification. Sans la
 * astuce `globalThis`, chaque rechargement créerait un nouveau PrismaClient et
 * ouvrirait de nouvelles connexions à la base. On garde donc une seule instance.
 *
 * Usage : `import { prisma } from "@/lib/prisma"` (uniquement côté serveur).
 */
import { PrismaClient } from "@prisma/client";

/**
 * Sécurise l'URL de la base pour le "pooler" de Supabase (port 6543, mode transaction).
 *
 * Ce pooler partage les connexions entre plusieurs fonctions Vercel. Sans
 * `pgbouncer=true`, Prisma réutilise des "requêtes préparées" qui n'existent plus
 * et les requêtes échouent AU HASARD (souvent après un moment, pas tout de suite) :
 * l'erreur typique est « prepared statement "s0" already exists ».
 * `connection_limit=1` : une fonction serverless n'a besoin que d'une connexion.
 *
 * On ajoute ces paramètres automatiquement s'ils manquent, pour ne pas dépendre
 * d'un copier-coller parfait dans Vercel.
 */
function databaseUrl(): string | undefined {
  const raw = process.env.DATABASE_URL;
  if (!raw) return raw;
  try {
    const url = new URL(raw);
    if (url.port === "6543") {
      if (!url.searchParams.has("pgbouncer")) url.searchParams.set("pgbouncer", "true");
      if (!url.searchParams.has("connection_limit")) url.searchParams.set("connection_limit", "1");
    }
    return url.toString();
  } catch {
    return raw; // URL illisible : on laisse Prisma afficher sa propre erreur
  }
}

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

const url = databaseUrl();
export const prisma =
  globalForPrisma.prisma ?? new PrismaClient(url ? { datasources: { db: { url } } } : undefined);

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
