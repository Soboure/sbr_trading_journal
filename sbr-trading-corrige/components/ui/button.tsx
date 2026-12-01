/**
 * Bouton réutilisable + `buttonStyles()` pour donner l'apparence d'un bouton à un <Link>.
 *
 * Pourquoi `buttonStyles` ? Écrire <Link><Button/></Link> met un <button> dans un <a>,
 * ce qui est invalide en HTML. On applique donc les mêmes classes directement au lien :
 *   <Link href="/trades/new" className={buttonStyles({ size: "sm" })}>Ajouter</Link>
 */
import { forwardRef, type ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md";

const variants: Record<Variant, string> = {
  primary: "bg-black text-white hover:bg-neutral-800 active:bg-neutral-900",
  secondary: "border border-neutral-300 bg-white text-black hover:bg-neutral-50 active:bg-neutral-100",
  ghost: "bg-transparent text-neutral-700 hover:bg-neutral-100 active:bg-neutral-200",
  danger: "bg-red-600 text-white hover:bg-red-700 active:bg-red-800",
};

const sizes: Record<Size, string> = {
  sm: "px-3 py-2 text-xs",
  md: "px-4 py-3 text-sm",
};

type StyleOptions = {
  variant?: Variant;
  size?: Size;
  fullWidth?: boolean;
  className?: string;
};

/** Construit la chaîne de classes Tailwind d'un bouton. */
export function buttonStyles({
  variant = "primary",
  size = "md",
  fullWidth = false,
  className = "",
}: StyleOptions = {}) {
  return [
    "inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-colors",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/20",
    "disabled:pointer-events-none disabled:opacity-50",
    variants[variant],
    sizes[size],
    fullWidth ? "w-full" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");
}

type Props = ButtonHTMLAttributes<HTMLButtonElement> & Omit<StyleOptions, "className"> & {
  className?: string;
};

export const Button = forwardRef<HTMLButtonElement, Props>(function Button(
  { variant, size, fullWidth, className, ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      className={buttonStyles({ variant, size, fullWidth, className })}
      {...props}
    />
  );
});
