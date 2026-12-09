/** Pied de page (fond noir) avec l'avertissement sur les risques du trading. */
export function LandingFooter() {
  return (
    <footer className="border-t border-white/10 bg-black py-10">
      <p className="mx-auto max-w-7xl px-4 text-center text-sm text-neutral-500 sm:px-6 lg:px-8">
        © {new Date().getFullYear()} SBR TRADING. Le trading comporte des risques de perte en capital.
      </p>
    </footer>
  );
}
