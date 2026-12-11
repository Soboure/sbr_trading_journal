/**
 * Layout de la zone connectée : /dashboard, /trades, /accounts, /settings/strategies…
 * (Le dossier "(app)" entre parenthèses est un "route group" : il groupe les pages
 * sous un même layout sans apparaître dans l'URL.)
 *
 * Ce layout redirige les visiteurs non connectés, MAIS ce n'est pas suffisant :
 * Next.js peut afficher une page sans repasser par son layout. Chaque page et
 * chaque Server Action doit donc aussi appeler `requireUserId()` (lib/session.ts).
 */
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { cookies } from "next/headers";
import { AppShell } from "@/components/layout/app-shell";
import { ThemeRoot } from "@/components/layout/theme-root";
import { parseTheme, THEME_COOKIE } from "@/lib/theme";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const theme = parseTheme((await cookies()).get(THEME_COOKIE)?.value);

  return (
    <ThemeRoot>
      <AppShell user={{ name: session.user.name ?? "Trader", email: session.user.email }} theme={theme}>
        {children}
      </AppShell>
    </ThemeRoot>
  );
}
