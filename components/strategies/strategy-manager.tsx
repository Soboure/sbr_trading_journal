"use client";

/**
 * Gestion des stratégies : ajout, renommage et suppression sur la même page.
 * Design noir et blanc : un bloc noir pour créer, une liste blanche avec une pastille noire par stratégie.
 * Ici pas de React Hook Form : un seul champ texte suffit, avec un simple `useState`.
 * La validation Zod reste faite côté serveur (voir actions.ts).
 */
import { useState, useTransition, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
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

/** La stratégie créée automatiquement à l'inscription pour les trades "sans méthode particulière". */
const isDefaultStrategy = (name: string) => name.trim().toUpperCase() === "AUCUNE";

const inputClass =
  "w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 text-sm text-neutral-950 outline-none transition placeholder:text-neutral-400 focus:border-black focus:ring-2 focus:ring-neutral-400/50";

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
    <div className="space-y-6">
      {/* ── Création : bloc noir ── */}
      <section className="rounded-3xl bg-black p-6 text-white sm:p-8">
        <h2 className="font-heading text-xl font-bold tracking-tight">Nouvelle stratégie</h2>
        <p className="mt-1 text-sm text-neutral-400">Donnez un nom à votre méthode : Breakout, Pullback, SMC…</p>

        <form onSubmit={handleCreate} className="mt-5 flex flex-col gap-3 sm:flex-row">
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Nom de la stratégie"
            aria-label="Nom de la nouvelle stratégie"
            maxLength={30}
            className={inputClass}
          />
          <Button type="submit" size="lg" className="shrink-0" disabled={pending || newName.trim() === ""}>
            Ajouter
          </Button>
        </form>

        {error && editingId === null && (
          <p role="alert" className="mt-3 rounded-xl bg-red-500/15 px-3 py-2 text-sm text-red-300">
            {error}
          </p>
        )}
      </section>

      {/* ── Liste : carte blanche, une pastille noire par stratégie ── */}
      <section>
        <h2 className="mb-3 text-sm font-semibold text-neutral-900">
          Vos stratégies <span className="font-normal text-neutral-400">({strategies.length})</span>
        </h2>

        {strategies.length === 0 ? (
          <p className="rounded-3xl border border-dashed border-neutral-300 bg-white p-8 text-center text-sm text-neutral-500">
            Aucune stratégie pour le moment. Créez la première ci-dessus.
          </p>
        ) : (
          <ul className="divide-y divide-neutral-200 overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-sm">
            {strategies.map((s) => (
              <li key={s.id} className="p-4 sm:px-6 sm:py-5">
                {editingId === s.id ? (
                  <form onSubmit={(e) => handleRename(e, s.id)} className="flex flex-col gap-3 sm:flex-row">
                    <input
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      aria-label={`Renommer ${s.name}`}
                      maxLength={30}
                      autoFocus
                      className={inputClass}
                    />
                    <div className="flex gap-2">
                      <Button type="submit" disabled={pending}>
                        Enregistrer
                      </Button>
                      <Button type="button" variant="secondary" disabled={pending} onClick={() => setEditingId(null)}>
                        Annuler
                      </Button>
                    </div>
                  </form>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex min-w-0 items-center gap-4">
                      <span
                        aria-hidden="true"
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-black font-heading text-lg font-extrabold text-white"
                      >
                        {s.name.trim().charAt(0).toUpperCase()}
                      </span>
                      <div className="min-w-0">
                        <p className="flex flex-wrap items-center gap-2 font-semibold text-neutral-950">
                          <span className="truncate">{s.name}</span>
                          {isDefaultStrategy(s.name) && (
                            <span className="rounded-full border border-neutral-300 px-2 py-0.5 text-[11px] font-medium text-neutral-600">
                              Par défaut
                            </span>
                          )}
                        </p>
                        <p className="text-sm text-neutral-500">
                          {s.tradesCount === 0 ? "Aucun trade" : `${s.tradesCount} trade${s.tradesCount > 1 ? "s" : ""}`}
                        </p>
                      </div>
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
                        className="text-red-600 hover:bg-red-50"
                        onClick={() => handleDelete(s)}
                      >
                        Supprimer
                      </Button>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}

        {error && editingId !== null && (
          <p role="alert" className="mt-3 text-sm text-red-600">
            {error}
          </p>
        )}
      </section>
    </div>
  );
}
