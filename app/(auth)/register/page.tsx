/**
 * /register — page d'inscription (Server Component).
 * Un utilisateur déjà connecté est renvoyé directement vers le dashboard.
 */
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { RegisterForm } from "@/components/auth/register-form";

export default async function RegisterPage() {
  // Vérifié en base : un vieux cookie d'un compte supprimé ne doit pas rediriger.
  if (await getCurrentUser()) redirect("/dashboard");

  return (
    <>
      <h1 className="mb-6 text-2xl font-bold tracking-tight">Créer un compte</h1>
      <RegisterForm />
      <p className="mt-6 text-center text-sm text-neutral-500">
        Déjà inscrit ?{" "}
        <Link href="/login" className="font-medium text-black underline">Se connecter</Link>
      </p>
    </>
  );
}
