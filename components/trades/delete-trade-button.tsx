"use client";

/** Bouton "Supprimer" du détail d'un trade : confirmation, puis Server Action (qui redirige vers /trades). */
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { deleteTradeAction } from "@/app/(app)/trades/actions";

export function DeleteTradeButton({ tradeId }: { tradeId: string }) {
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  function handleClick() {
    if (!window.confirm("Supprimer ce trade définitivement ?")) return;
    setError(undefined);
    startTransition(async () => {
      const result = await deleteTradeAction(tradeId);
      if (result.error) setError(result.error);
    });
  }

  return (
    <div>
      <Button variant="ghost" className="text-red-600" disabled={pending} onClick={handleClick}>
        {pending ? "Suppression…" : "Supprimer"}
      </Button>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
