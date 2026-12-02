"use client";

/**
 * Gestion des stratégies : ajout, renommage et suppression sur la même page.
 * Ici pas de React Hook Form : un seul champ texte suffit, avec un simple `useState`.
 * La validation Zod reste faite côté serveur (voir actions.ts).
 */
import { useState, useTransition, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { inputClass } from "@/components/ui/field";
import {
  createStrategyAction,
  deleteStrategyAction,
  renameStrategyAction,
} from "@/app/(app)/settings/strategies/actions";
import type { ActionResult } from "@/lib/action-result";

export type StrategyItem = {
  id: string;
  name: string;
  /** Nombre de trades qui utilisent cette stratégie. */
  tradesCount: number;
};

export function StrategyManager({ strategies }: { strategies: StrategyItem[] }) {
  const [newName, setNewName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  /** Lance une Server Action ; en cas de succès, exécute `onSuccess`. */
  function run(task: () => Promise<ActionResult>, onSuccess?: () => void) {
    setError(undefined);
    startTransition(async () => {
      const result = await task();
      if (result.error) setError(result.error);
      else onSuccess?.();
    });
  }

  function handleCreate(e: FormEvent) {
    e.preventDefault();
    run(() => createStrategyAction(newName), () => setNewName(""));
  }

  function handleRename(e: FormEvent, id: string) {
    e.preventDefault();
    run(() => renameStrategyAction(id, editName), () => setEditingId(null));
  }

  function handleDelete(strategy: StrategyItem) {
    const note =
      strategy.tradesCount > 0
        ? ` Ses ${strategy.tradesCount} trade(s) seront conservés, sans stratégie.`
        : "";
    if (!window.confirm(`Supprimer la stratégie « ${strategy.name} » ?${note}`)) return;
    run(() => deleteStrategyAction(strategy.id));
  }

  return (
    <div className="space-y-4">
      {/* Ajout */}
      <Card>
        <form onSubmit={handleCreate} className="flex gap-2">
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Nouvelle stratégie (ex. Breakout)"
            aria-label="Nom de la nouvelle stratégie"
            maxLength={30}
            className={inputClass}
          />
          <Button type="submit" disabled={pending || newName.trim() === ""}>
            Ajouter
          </Button>
        </form>
      </Card>

      {error && <p className="text-sm text-red-600">{error}</p>}

      {/* Liste */}
      <div className="space-y-3">
        {strategies.map((s) => (
          <Card key={s.id}>
            {editingId === s.id ? (
              <form onSubmit={(e) => handleRename(e, s.id)} className="flex gap-2">
                <input
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  aria-label={`Renommer ${s.name}`}
                  maxLength={30}
                  autoFocus
                  className={inputClass}
                />
                <Button type="submit" size="sm" disabled={pending}>
                  OK
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  disabled={pending}
                  onClick={() => setEditingId(null)}
                >
                  Annuler
                </Button>
              </form>
            ) : (
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-neutral-900">{s.name}</p>
                  <p className="text-xs text-neutral-500">
                    {s.tradesCount} trade{s.tradesCount > 1 ? "s" : ""}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={pending}
                    onClick={() => {
                      setEditingId(s.id);
                      setEditName(s.name);
                    }}
                  >
                    Renommer
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={pending}
                    className="text-red-600"
                    onClick={() => handleDelete(s)}
                  >
                    Supprimer
                  </Button>
                </div>
              </div>
            )}
          </Card>
        ))}
      </div>

      {strategies.length === 0 && (
        <p className="text-center text-sm text-neutral-400">Aucune stratégie pour le moment.</p>
      )}
    </div>
  );
}
