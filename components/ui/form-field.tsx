/**
 * Champ de formulaire pour React Hook Form (pages de connexion / inscription).
 * `forwardRef` est nécessaire : React Hook Form a besoin d'accéder à l'<input> réel
 * via `{...register("email")}`.
 */
import { forwardRef, type InputHTMLAttributes } from "react";

// `size` existe déjà sur <input> (nombre de caractères) : on le retire pour réutiliser ce nom.
type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "size"> & {
  label: string;
  error?: string;
  /** "lg" : grand champ arrondi (formulaire d'inscription de la page d'accueil). */
  size?: "md" | "lg";
};

export const FormField = forwardRef<HTMLInputElement, Props>(function FormField(
  { label, error, id, size = "md", ...props },
  ref,
) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className={size === "lg" ? "text-base font-medium" : "text-sm font-medium"}>
        {label}
      </label>
      <input
        ref={ref}
        id={id}
        {...props}
        className={`w-full border border-neutral-300 outline-none transition focus:border-black focus:ring-2 focus:ring-black/10 ${
          size === "lg" ? "rounded-xl px-4 py-3.5 text-base" : "rounded-lg px-3 py-2 text-sm"
        }`}
      />
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
});
