/**
 * Configuration d'Auth.js (NextAuth v5) — connexion par email + mot de passe.
 *
 * Exporte :
 *  - `auth()`    : lit la session dans un Server Component ou une Server Action
 *  - `signIn()`  : connecte l'utilisateur (appelé par nos Server Actions)
 *  - `signOut()` : déconnecte l'utilisateur
 *  - `handlers`  : routes HTTP d'Auth.js (branchées dans app/api/auth/[...nextauth])
 */
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/validations/auth";

export const { handlers, auth, signIn, signOut } = NextAuth({
  // Session "JWT" : un jeton signé stocké dans un cookie, pas de table de sessions.
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers: [
    Credentials({
      // Appelée à chaque tentative de connexion. Renvoyer null = refus.
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) return null;

        let user;
        try {
          user = await prisma.user.findUnique({
            where: { email: parsed.data.email },
          });
        } catch (e) {
          // Base injoignable (mot de passe changé, projet Supabase en pause, pooler…).
          // On l'écrit dans les logs Vercel, puis on relance : loginAction affichera
          // "service indisponible" au lieu de "mot de passe incorrect".
          console.error("[auth] Erreur base de données pendant la connexion :", e);
          throw e;
        }
        if (!user) return null;

        // bcrypt compare le mot de passe saisi avec le hash stocké en base.
        const ok = await bcrypt.compare(parsed.data.password, user.passwordHash);
        if (!ok) return null;

        return { id: user.id, name: user.name, email: user.email };
      },
    }),
  ],
  callbacks: {
    // Par défaut, la session ne contient pas l'id : on le copie depuis le jeton (token.sub).
    session({ session, token }) {
      if (token.sub) session.user.id = token.sub;
      return session;
    },
  },
});
