"use client";

/**
 * Gestion des règles de trading : ajout, modification et suppression sur la même page.
 * Même principe que <StrategyManager> : un `useState` par champ, une Server Action par opération,
 * et la validation Zod faite côté serveur (voir app/(app)/rules/actions.ts).
 */
import { useState, useTransition, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { createRuleAction, deleteRuleAction, updateRuleAction } from "@/app/(app)/rules/actions";
import type { ActionResult } from "@/lib/action-result";

export type RuleItem = { id: string; text: string };

const MAX_LENGTH = 300;

const textareaClass =
  "w-full resize-y rounded-xl border border-neutral-300 bg-white px-4 py-3 text-sm text-neutral-950 outline-none transition placeholder:text-neutral-400 focus:border-black focus:ring-2 focus:ring-neutral-400/50";

export function RuleManager({ rules }: { rules: RuleItem[] }) {
  const [newText, setNewText] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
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
    run(() => createRuleAction(newText), () => setNewText(""));
  }

  function handleUpdate(e: FormEvent, id: string) {
    e.preventDefault();
    run(() => updateRuleAction(id, editText), () => setEditingId(null));
  }

  function handleDelete(rule: RuleItem, index: number) {
    if (!window.confirm(`Supprimer la règle n°${index + 1} ?`)) return;
    run(() => deleteRuleAction(rule.id));
  }

  return (
    <div className="space-y-6">
      {/* ── Ajout : bloc noir ── */}
      <section className="rounded-3xl bg-black p-6 text-white sm:p-8">
        <h2 className="font-heading text-xl font-bold tracking-tight">Nouvelle règle</h2>
        <p className="mt-1 text-sm text-neutral-400">Quelle erreur ne veux-tu plus refaire ?</p>

        <form onSubmit={handleCreate} className="mt-5 space-y-3">
          <textarea
            value={newText}
            onChange={(e) => setNewText(e.target.value)}
            placeholder="Ex. : Je n'entre jamais en position sans confirmation sur mon timeframe d'entrée."
            aria-label="Texte de la nouvelle règle"
            maxLength={MAX_LENGTH}
            rows={3}
            className={textareaClass}
          />
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs text-neutral-500">
              {newText.length}/{MAX_LENGTH}
            </span>
            <Button type="submit" size="lg" disabled={pending || newText.trim() === ""}>
              Ajouter la règle
            </Button>
          </div>
        </form>

        {error && editingId === null && (
          <p role="alert" className="mt-3 rounded-xl bg-red-500/15 px-3 py-2 text-sm text-red-300">
            {error}
          </p>
        )}
      </section>

      {/* ── Liste numérotée des règles ── */}
      <section>
        <h2 className="mb-3 text-sm font-semibold text-neutral-900">
          Règles à respecter <span className="font-normal text-neutral-400">({rules.length})</span>
        </h2>

        {rules.length === 0 ? (
          <p className="rounded-3xl border border-dashed border-neutral-300 bg-white p-8 text-center text-sm text-neutral-500">
            Aucune règle pour le moment. Écris la première ci-dessus après avoir analysé tes trades.
          </p>
        ) : (
          <ol className="divide-y divide-neutral-200 overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-sm">
            {rules.map((rule, index) => (
              <li key={rule.id} className="p-4 sm:px-6 sm:py-5">
                {editingId === rule.id ? (
                  <form onSubmit={(e) => handleUpdate(e, rule.id)} className="space-y-3">
                    <textarea
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      aria-label={`Modifier la règle n°${index + 1}`}
                      maxLength={MAX_LENGTH}
                      rows={3}
                      autoFocus
                      className={textareaClass}
                    />
                    <div className="flex gap-2">
                      <Button type="submit" disabled={pending || editText.trim() === ""}>
                        Enregistrer
                      </Button>
                      <Button type="button" variant="secondary" disabled={pending} onClick={() => setEditingId(null)}>
                        Annuler
                      </Button>
                    </div>
                  </form>
                ) : (
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                    <div className="flex min-w-0 items-start gap-4">
                      <span
                        aria-hidden="true"
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-black font-heading text-sm font-extrabold text-white"
                      >
                        {index + 1}
                      </span>
                      <p className="whitespace-pre-line break-words pt-1.5 text-sm font-medium leading-relaxed text-neutral-900">
                        {rule.text}
                      </p>
                    </div>

                    <div className="flex shrink-0 gap-2 pl-13 sm:pl-0">
                      <Button
                        size="sm"
                        variant="secondary"
                        disabled={pending}
                        onClick={() => {
                          setEditingId(rule.id);
                          setEditText(rule.text);
                          setError(undefined);
                        }}
                      >
                        Modifier
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={pending}
                        className="text-red-600 hover:bg-red-50"
                        onClick={() => handleDelete(rule, index)}
                      >
                        Supprimer
                      </Button>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ol>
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
