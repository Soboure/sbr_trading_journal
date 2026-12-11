/**
 * Écran de chargement affiché INSTANTANÉMENT pendant qu'une page de la zone connectée
 * récupère ses données : la navigation paraît immédiate au lieu de rester figée.
 * (Next.js utilise automatiquement ce fichier comme "Suspense" autour de la page.)
 */
export default function Loading() {
  return (
    <div className="animate-pulse space-y-6" role="status" aria-label="Chargement">
      <div className="space-y-2">
        <div className="h-8 w-48 rounded-lg bg-neutral-200" />
        <div className="h-4 w-64 rounded bg-neutral-100" />
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-28 rounded-2xl border border-neutral-200 bg-white" />
        ))}
      </div>
      <div className="h-72 rounded-2xl border border-neutral-200 bg-white" />
    </div>
  );
}
