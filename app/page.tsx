import Link from "next/link";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function Home() {
  const userCount = await prisma.user.count();

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-white text-black">
      <h1 className="text-4xl font-bold tracking-tight">SBR TRADING</h1>
      <p className="text-neutral-500">Utilisateurs en base : {userCount}</p>
      <div className="flex gap-3">
        <Link
          href="/login"
          className="rounded-lg border border-neutral-300 px-4 py-2 text-sm transition hover:bg-neutral-100"
        >
          Connexion
        </Link>
        <Link
          href="/register"
          className="rounded-lg bg-black px-4 py-2 text-sm text-white transition hover:bg-neutral-800"
        >
          S&apos;inscrire
        </Link>
      </div>
    </main>
  );
}