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

export const ChartIcon = (p: IconProps) => <Icon d="M3 3v18h18M7 15l4-4 3 3 5-6" {...p} />;

export const ShieldIcon = (p: IconProps) => (
  <Icon d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3zM9 12l2 2 4-4" {...p} />
);

export const ImageIcon = (p: IconProps) => <Icon d="M4 5h16v14H4zM4 15l4-4 4 4 3-3 5 5" {...p} />;

export const LayersIcon = (p: IconProps) => <Icon d="M12 3l9 5-9 5-9-5 9-5zM3 13l9 5 9-5" {...p} />;

export const ClockIcon = (p: IconProps) => <Icon d="M12 6v6l4 2M21 12a9 9 0 11-18 0 9 9 0 0118 0z" {...p} />;

export const ArrowRightIcon = (p: IconProps) => <Icon d="M5 12h14m-6-6l6 6-6 6" {...p} />;
