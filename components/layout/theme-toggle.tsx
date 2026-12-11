"use client";

/**
 * Bouton "Mode sombre / Mode clair".
 * Au clic : on bascule la classe `dark` sur #theme-root (effet immédiat) et on retient le choix
 * dans un cookie d'un an (lu côté serveur par ThemeRoot au prochain chargement).
 */
import { useState } from "react";
import { MoonIcon, SunIcon } from "@/components/ui/icons";
import { THEME_COOKIE, type Theme } from "@/lib/theme";

export function ThemeToggle({ initialTheme, variant }: { initialTheme: Theme; variant: "sidebar" | "icon" }) {
  const [theme, setTheme] = useState<Theme>(initialTheme);

  function toggle() {
    const next: Theme = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.getElementById("theme-root")?.classList.toggle("dark", next === "dark");
    document.cookie = `${THEME_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
  }

  const isDark = theme === "dark";
  const label = isDark ? "Passer en mode clair" : "Passer en mode sombre";
  const Icon = isDark ? SunIcon : MoonIcon;

  if (variant === "icon") {
    return (
      <button
        type="button"
        onClick={toggle}
        aria-label={label}
        className="flex h-8 w-8 items-center justify-center rounded-lg border border-neutral-200 text-neutral-700 transition active:bg-neutral-100"
      >
        <Icon className="h-4 w-4" />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggle}
      className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-900"
    >
      <Icon className="h-5 w-5" />
      {isDark ? "Mode clair" : "Mode sombre"}
    </button>
  );
}
