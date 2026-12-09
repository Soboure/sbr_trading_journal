"use server";

/** Déconnexion : utilisée par le bouton du menu latéral et de l'en-tête mobile. */
import { signOut } from "@/auth";

export async function signOutAction() {
  await signOut({ redirectTo: "/login" });
}
