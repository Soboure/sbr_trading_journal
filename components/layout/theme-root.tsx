/**
 * Enveloppe qui applique le thème (clair par défaut, sombre si le cookie `theme=dark`).
 * Server Component : il lit le cookie, donc la page arrive déjà dans le bon thème.
 * Les règles du thème sombre sont dans app/globals.css (classe `.dark`).
 */
import { cookies } from "next/headers";
import { parseTheme, THEME_COOKIE } from "@/lib/theme";

export async function ThemeRoot({ children }: { children: React.ReactNode }) {
  const theme = parseTheme((await cookies()).get(THEME_COOKIE)?.value);
  return (
    <div id="theme-root" className={theme === "dark" ? "dark" : ""}>
      {children}
    </div>
  );
}
