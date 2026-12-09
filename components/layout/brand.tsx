/** Logo : un carré vert fluo avec une courbe noire + le nom "SBR TRADING". Réutilisé partout. */
export function Brand({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-neon text-black">
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2.2} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 17l5-5 4 4 7-8" />
        </svg>
      </span>
      <span className="text-sm font-bold tracking-[0.18em]">SBR TRADING</span>
    </span>
  );
}
