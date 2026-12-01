/**
 * /login — page de connexion (Server Component).
 * Un utilisateur déjà connecté est renvoyé directement vers le dashboard.
 */
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { LoginForm } from "@/components/auth/login-form";

export default async function LoginPage() {
  if (await auth()) redirect("/dashboard");

  return (
    <>
      <h1 className="mb-6 text-2xl font-bold tracking-tight">Connexion</h1>
      <LoginForm />
      <p className="mt-6 text-center text-sm text-neutral-500">
        Pas de compte ?{" "}
        <Link href="/register" className="font-medium text-black underline">S&apos;inscrire</Link>
      </p>
    </>
  );
}
