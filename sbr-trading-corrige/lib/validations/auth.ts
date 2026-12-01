/**
 * Schémas Zod de l'authentification.
 * Les MÊMES schémas servent côté navigateur (retour immédiat dans le formulaire)
 * et côté serveur (la vraie protection : on ne fait jamais confiance au navigateur).
 */
import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Email invalide"),
  password: z.string().min(1, "Mot de passe requis"),
});

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Nom trop court").max(60),
    email: z.string().trim().toLowerCase().email("Email invalide"),
    // 72 = limite de bcrypt : au-delà, les caractères sont ignorés.
    password: z.string().min(8, "8 caractères minimum").max(72),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Les mots de passe ne correspondent pas",
    path: ["confirmPassword"],
  });

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
