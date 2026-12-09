/** Message affiché à la place d'un graphique quand il n'y a pas encore de données à tracer. */
import { ChartIcon } from "@/components/ui/icons";

export function ChartEmpty({ message = "Aucun trade clôturé sur cette période." }: { message?: string }) {
  return (
    <div className="flex h-40 flex-col items-center justify-center gap-3 text-center">
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-neutral-100 text-neutral-400">
        <ChartIcon className="h-5 w-5" strokeWidth={1.5} />
      </span>
      <p className="max-w-xs text-sm text-neutral-500">{message}</p>
    </div>
  );
}
