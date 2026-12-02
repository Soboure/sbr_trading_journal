/**
 * Icônes SVG (style "contour"). Une seule définition par icône, réutilisée partout
 * (navigation, états vides…). La couleur suit `currentColor` : on la change avec
 * une classe de texte Tailwind (ex. `text-neutral-400`).
 */

type IconProps = { className?: string; strokeWidth?: number };

function Icon({ d, className = "h-5 w-5", strokeWidth = 1.8 }: IconProps & { d: string }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      aria-hidden="true"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d={d} />
    </svg>
  );
}

export const DashboardIcon = (p: IconProps) => (
  <Icon d="M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z" {...p} />
);

export const TradesIcon = (p: IconProps) => (
  <Icon
    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
    {...p}
  />
);

export const PlusIcon = (p: IconProps) => <Icon d="M12 4v16m8-8H4" strokeWidth={2} {...p} />;

export const WalletIcon = (p: IconProps) => (
  <Icon
    d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
    {...p}
  />
);
