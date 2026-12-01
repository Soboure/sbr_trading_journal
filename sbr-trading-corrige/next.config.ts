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
