/** Carte "état vide" : icône, message et bouton d'action (ex. "Aucun trade enregistré"). */
import type { ReactNode } from "react";
import { Card } from "./card";

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <Card className="flex flex-col items-center gap-4 py-14 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-neutral-100 text-neutral-400">
        {icon}
      </div>
      <div>
        <p className="font-medium text-neutral-900">{title}</p>
        {description && <p className="mt-1 text-sm text-neutral-500">{description}</p>}
      </div>
      {action}
    </Card>
  );
}
