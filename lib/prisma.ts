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

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
