import type { NextConfig } from "next";

/**
 * Configuration de Next.js.
 *
 * ⚠️ On n'active PAS `cacheComponents` (le nouveau mode de cache de Next 16) :
 * avec lui, toute lecture de données (Prisma, session) doit être enveloppée dans
 * <Suspense>, et `export const dynamic = ...` devient interdit. Le mode classique
 * est plus simple à comprendre pour apprendre l'App Router.
 */
const nextConfig: NextConfig = {
  experimental: {
    // Ne charge que les parties de Recharts réellement utilisées (page dashboard plus légère).
    optimizePackageImports: ["recharts"],
    // Une Server Action est limitée à 1 Mo par défaut. Les captures d'écran peuvent
    // faire jusqu'à 4 Mo (voir lib/screenshot.ts) : on laisse un peu de marge.
    // ⚠️ Vercel refuse de toute façon les requêtes de plus de 4,5 Mo.
    serverActions: { bodySizeLimit: "4.5mb" },
  },

  // Branche Tailwind sur les fichiers .css avec Turbopack (généré par create-next-app).
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
