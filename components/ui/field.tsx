/**
 * Éléments de formulaire du thème "mobile" (utilisés par le formulaire de trade).
 *  - `inputClass` : classes communes aux <input>, <select> et <textarea>
 *  - `Field`      : un libellé relié à son champ via `htmlFor` (accessibilité)
 * Note : les formulaires d'authentification utilisent `FormField` (React Hook Form).
 */
import type { ReactNode } from "react";

export const inputClass =
  "w-full rounded-xl border border-neutral-300 bg-white px-3 py-3 text-sm outline-none transition focus:border-black";

export function Field({
  label,
  htmlFor,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  /** Message d'erreur de validation affiché sous le champ. */
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-xs font-medium text-neutral-600">
        {label}
      </label>
      {children}
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
