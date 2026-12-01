/**
 * Champ de formulaire pour React Hook Form (pages de connexion / inscription).
 * `forwardRef` est nécessaire : React Hook Form a besoin d'accéder à l'<input> réel
 * via `{...register("email")}`.
 */
import { forwardRef, type InputHTMLAttributes } from "react";

type Props = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
};

export const FormField = forwardRef<HTMLInputElement, Props>(function FormField(
  { label, error, id, ...props },
  ref,
) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <input
        ref={ref}
        id={id}
        {...props}
        className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm outline-none transition focus:border-black focus:ring-2 focus:ring-black/10"
      />
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
});
