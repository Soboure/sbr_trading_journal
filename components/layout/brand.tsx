/**
 * Logo SBR TRADING : « SBR » + une bougie japonaise + « TRADING ». Réutilisé partout.
 *
 * - tone="light" (par défaut) : pour un fond clair → texte noir, bougie néon avec contour noir.
 * - tone="dark" : pour un fond noir → texte blanc, bougie entièrement néon.
 * - stacked : version empilée (bougie à gauche, « SBR » au-dessus de « TRADING »).
 *
 * Les fichiers du logo (SVG, PNG pour les réseaux) sont dans public/brand/.
 */
type Tone = "light" | "dark";

/** La bougie seule. Les tailles viennent des classes passées par le parent. */
function Candle({ tone, className }: { tone: Tone; className: string }) {
  const onDark = tone === "dark";
  return (
    <svg viewBox="0 0 20 100" className={`shrink-0 ${className}`} aria-hidden="true">
      <line
        x1="10"
        y1="2"
        x2="10"
        y2="98"
        stroke={onDark ? "var(--color-neon)" : "var(--logo-ink, #0a0a0a)"}
        strokeWidth={3.5}
        strokeLinecap="round"
      />
      <rect
        x={onDark ? 1.5 : 2.75}
        y="26"
        width={onDark ? 17 : 14.5}
        height="48"
        rx="3"
        fill="var(--color-neon)"
        stroke={onDark ? undefined : "var(--logo-ink, #0a0a0a)"}
        strokeWidth={onDark ? undefined : 3.5}
      />
    </svg>
  );
}

export function Brand({
  className = "",
  tone = "light",
  stacked = false,
}: {
  className?: string;
  tone?: Tone;
  stacked?: boolean;
}) {
  const sbrColor = tone === "dark" ? "text-white" : "text-neutral-950";
  const tradingColor = tone === "dark" ? "text-neutral-400" : "text-neutral-500";

  if (stacked) {
    return (
      <span className={`inline-flex items-center gap-3 ${className}`}>
        <Candle tone={tone} className="h-16 w-3.5" />
        <span className="flex flex-col gap-1.5 leading-none">
          <span className={`font-heading text-[2.6rem] font-extrabold tracking-[-0.03em] ${sbrColor}`}>SBR</span>
          <span className={`text-[0.7rem] font-medium tracking-[0.5em] ${tradingColor}`}>TRADING</span>
        </span>
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <span className={`font-heading text-2xl font-extrabold leading-none tracking-[-0.03em] ${sbrColor}`}>SBR</span>
      <Candle tone={tone} className="h-7 w-1.5" />
      <span className={`text-[0.65rem] font-medium leading-none tracking-[0.3em] ${tradingColor}`}>TRADING</span>
    </span>
  );
}
