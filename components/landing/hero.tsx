/** Section d'en-tête (fond noir) : grande promesse, deux boutons et carte d'aperçu inclinée. */
import Link from "next/link";
import { buttonStyles } from "@/components/ui/button";

/** Aperçu du dashboard avec des données d'EXEMPLE (dessiné en HTML/SVG, ce n'est pas une vraie capture). */
function PreviewCard() {
  const kpis = [
    { label: "P&L net", value: "+1\u00a0284,50", tone: "text-emerald-600" },
    { label: "Taux de réussite", value: "58,3 %", tone: "text-neutral-950" },
    { label: "Profit factor", value: "1,74", tone: "text-neutral-950" },
  ];
  const line = "M0 118 L48 106 L96 112 L144 84 L192 94 L240 62 L288 72 L336 40 L384 50 L432 18 L480 26";

  return (
    <div className="relative mx-auto w-full max-w-xl lg:max-w-none">
      <div
        className="rotate-1 rounded-3xl bg-white p-4 text-neutral-950 shadow-[0_40px_100px_-30px_rgba(255,255,255,0.18)] sm:p-5"
        role="img"
        aria-label="Aperçu d'un dashboard : P&L net, taux de réussite, profit factor et courbe d'equity (données d'exemple)"
      >
        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          {kpis.map((k) => (
            <div key={k.label} className="rounded-2xl bg-neutral-100 p-3 sm:p-4">
              <p className="text-[11px] font-medium text-neutral-500 sm:text-sm">{k.label}</p>
              <p className={`mt-1 whitespace-nowrap font-heading text-base font-extrabold tracking-tight sm:text-3xl ${k.tone}`}>{k.value}</p>
            </div>
          ))}
        </div>

        <div className="mt-2 rounded-2xl bg-neutral-100 p-4 sm:mt-3 sm:p-5">
          <p className="text-xs font-medium text-neutral-500 sm:text-sm">Courbe d&apos;equity</p>
          <svg viewBox="0 0 480 130" className="mt-3 h-32 w-full sm:h-48" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id="hero-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#a3a3a3" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#a3a3a3" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d={`${line} L480 130 L0 130 Z`} fill="url(#hero-fill)" />
            <path d={line} fill="none" stroke="#0a0a0a" strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          </svg>
        </div>
      </div>
      <p className="mt-6 text-center text-xs text-neutral-500">Aperçu illustratif — données d&apos;exemple</p>
    </div>
  );
}

export function Hero({ isLoggedIn }: { isLoggedIn: boolean }) {
  return (
    <section className="bg-black text-white">
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 pb-20 pt-12 sm:px-6 lg:grid-cols-2 lg:gap-12 lg:px-8 lg:pb-28 lg:pt-20">
        <div>
          <h1 className="font-heading text-5xl font-extrabold leading-[0.98] tracking-[-0.03em] sm:text-6xl lg:text-7xl">
            Journalisez chaque trade. Comprenez chaque résultat.
          </h1>

          <p className="mt-8 max-w-xl text-lg leading-relaxed text-neutral-400">
            SBR TRADING est un journal de trading 100&nbsp;% gratuit. Vous saisissez vos trades, nous calculons vos
            statistiques et dessinons votre courbe d&apos;equity.
          </p>

          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Link href={isLoggedIn ? "/dashboard" : "/register"} className={buttonStyles({ variant: "light", size: "lg", pill: true })}>
              {isLoggedIn ? "Ouvrir mon dashboard" : "Créer mon journal gratuit"}
            </Link>
            <Link href="/comment-ca-marche" className={buttonStyles({ variant: "outlineLight", size: "lg", pill: true })}>
              Voir comment ça marche
            </Link>
          </div>
        </div>

        <PreviewCard />
      </div>
    </section>
  );
}
