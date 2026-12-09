/** Pagination "Précédent / Suivant". Chaque bouton est un lien : la page reste un Server Component. */
import Link from "next/link";

type Props = {
  page: number;
  pageCount: number;
  /** Construit l'URL d'une page (garde les filtres en cours). */
  hrefFor: (page: number) => string;
};

const base = "inline-flex items-center rounded-xl border px-4 py-2 text-sm font-medium transition";

export function Pagination({ page, pageCount, hrefFor }: Props) {
  if (pageCount <= 1) return null;

  return (
    <nav aria-label="Pagination" className="flex items-center justify-between gap-3">
      {page > 1 ? (
        <Link href={hrefFor(page - 1)} className={`${base} border-neutral-300 bg-white text-neutral-900 hover:bg-neutral-50`}>
          ← Précédent
        </Link>
      ) : (
        <span aria-disabled="true" className={`${base} border-neutral-200 bg-neutral-50 text-neutral-300`}>
          ← Précédent
        </span>
      )}

      <span className="text-sm text-neutral-500">
        Page {page} sur {pageCount}
      </span>

      {page < pageCount ? (
        <Link href={hrefFor(page + 1)} className={`${base} border-neutral-300 bg-white text-neutral-900 hover:bg-neutral-50`}>
          Suivant →
        </Link>
      ) : (
        <span aria-disabled="true" className={`${base} border-neutral-200 bg-neutral-50 text-neutral-300`}>
          Suivant →
        </span>
      )}
    </nav>
  );
}
