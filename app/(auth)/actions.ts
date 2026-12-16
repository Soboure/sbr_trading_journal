"use server";

/**
 * Server Actions d'authentification.
 * "use server" : ces fonctions s'exécutent sur le serveur, mais les formulaires
 * (Client Components) les appellent comme de simples fonctions asynchrones.
 */
import bcrypt from "bcryptjs";
import { Prisma } from "@prisma/client";
import { AuthError } from "next-auth";
import { signIn } from "@/auth";
import { prisma } from "@/lib/prisma";
import { loginSchema, registerSchema } from "@/lib/validations/auth";
import type { ActionResult } from "@/lib/action-result";

/** Stratégies créées automatiquement à l'inscription. */
const DEFAULT_STRATEGIES = ["AUCUNE", "SMC"];

export async function registerAction(input: unknown): Promise<ActionResult> {
  // 1. Validation côté serveur (jamais confiance au navigateur).
  const parsed = registerSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { name, email, password } = parsed.data;

  // 2. Création de l'utilisateur avec ses stratégies par défaut.
  const passwordHash = await bcrypt.hash(password, 10); // 10 tours : sûr et ~4x plus rapide que 12 (bcryptjs est du JavaScript pur)
  try {
    await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        strategies: { create: DEFAULT_STRATEGIES.map((s) => ({ name: s })) },
      },
    });
  } catch (e) {
    // P2002 = contrainte d'unicité violée : l'email existe déjà
    // (couvre aussi le cas de deux inscriptions simultanées).
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      return { error: "Un compte existe déjà avec cet email." };
    }
    throw e;
  }

  // 3. Connexion automatique. En cas de succès, signIn lance une redirection
  //    (qui est une exception spéciale de Next.js : on ne la rattrape pas).
  try {
    await signIn("credentials", { email, password, redirectTo: "/dashboard" });
  } catch (e) {
    if (e instanceof AuthError) {
      // Le compte EST créé : seule la connexion automatique a échoué.
      console.error("[register] Compte créé mais connexion auto impossible :", e.type, e.cause ?? e);
      return { error: "Ton compte est créé. Connecte-toi depuis la page Connexion." };
    }
    throw e; // redirection de succès
  }
  return {};
}

export async function loginAction(input: unknown): Promise<ActionResult> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) return { error: "Email ou mot de passe incorrect." };

  try {
    await signIn("credentials", { ...parsed.data, redirectTo: "/dashboard" });
  } catch (e) {
    if (e instanceof AuthError) {
      // "CredentialsSignin" = authorize() a renvoyé null : email inconnu OU mauvais
      // mot de passe (message volontairement identique pour les deux).
      if (e.type === "CredentialsSignin") return { error: "Email ou mot de passe incorrect." };
      // Toute autre AuthError = un vrai plantage (base injoignable, secret manquant…).
      // Avant, il s'affichait aussi comme "mot de passe incorrect" et cachait la panne.
      console.error("[login] Échec technique de la connexion :", e.type, e.cause ?? e);
      return { error: SERVICE_DOWN };
    }
    throw e; // la redirection de succès passe par ici : il faut la relancer
  }
  return {};
}

const SERVICE_DOWN =
  "Connexion impossible pour le moment (problème technique, pas ton mot de passe). Réessaie dans une minute.";
