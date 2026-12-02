/**
 * Layout de la zone connectée : /dashboard, /trades, /accounts…
 * (Le dossier "(app)" entre parenthèses est un "route group" : il groupe les pages
 * sous un même layout sans apparaître dans l'URL.)
 *
 * Ce layout redirige les visiteurs non connectés, MAIS ce n'est pas suffisant :
 * Next.js peut afficher une page sans repasser par son layout. Chaque page et
 * chaque Server Action doit donc aussi appeler `requireUserId()` (lib/session.ts).
 */
import { redirect } from "next/navigation";
import { auth, signOut } from "@/auth";
import { BottomNav } from "@/components/layout/bottom-nav";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  return (
    <div className="min-h-screen bg-neutral-50 pb-24">
      {/* En-tête : nom de l'utilisateur + déconnexion */}
      <header className="sticky top-0 z-40 border-b border-neutral-200 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-lg items-center justify-between px-4 py-3">
          <div>
            <p className="text-xs font-medium text-neutral-400">SBR TRADING</p>
            <p className="text-sm font-semibold text-neutral-900">{session.user.name}</p>
          </div>

          {/* Server Action écrite directement dans le formulaire ("use server" en ligne). */}
          <form
            action={async () => {
              "use server";
              await signOut({ redirectTo: "/login" });
            }}
          >
            <button
              type="submit"
              className="rounded-lg border border-neutral-200 px-3 py-1.5 text-xs font-medium text-neutral-600 transition active:bg-neutral-100"
            >
              Déconnexion
            </button>
          </form>
        </div>
      </header>

      <main className="mx-auto max-w-lg px-4 pt-4">{children}</main>

      {/* Navigation du bas (Client Component) */}
      <BottomNav />
    </div>
  );
}
