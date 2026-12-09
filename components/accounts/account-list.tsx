"use client";

/**
 * Liste interactive des comptes : ajout, modification et suppression sur la même page.
 * Client Component : il garde en mémoire quel formulaire est ouvert (`mode`).
 * Les données (`accounts`) viennent du Server Component de la page ; après chaque
 * Server Action, Next.js recharge la page et cette liste reçoit les nouvelles données.
 */
import { useState, useTransition } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { WalletIcon } from "@/components/ui/icons";
import { ACCOUNT_TYPE_LABELS, type AccountType } from "@/lib/trade-options";
import { deleteAccountAction } from "@/app/(app)/accounts/actions";
import type { ActionResult } from "@/lib/action-result";
import { AccountForm } from "./account-form";
import type { AccountItem } from "./types";

const TYPE_TONES: Record<AccountType, "neutral" | "green" | "blue"> = {
  DEMO: "neutral",
  REAL: "green",
  PROP_FIRM: "blue",
};

/** idle = rien d'ouvert · create = formulaire d'ajout · edit = modification d'un compte */
type Mode = { kind: "idle" } | { kind: "create" } | { kind: "edit"; id: string };

export function AccountList({ accounts }: { accounts: AccountItem[] }) {
  const [mode, setMode] = useState<Mode>({ kind: "idle" });
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  const close = () => setMode({ kind: "idle" });

  /** Lance une Server Action et affiche son erreur éventuelle. */
  function run(task: () => Promise<ActionResult>) {
    setError(undefined);
    startTransition(async () => {
      const result = await task();
      if (result.error) setError(result.error);
    });
  }

  function handleDelete(account: AccountItem) {
    const warning =
      account.tradesCount > 0
        ? ` Ses ${account.tradesCount} trade(s) seront aussi supprimés définitivement.`
        : "";
    if (!window.confirm(`Supprimer le compte « ${account.name} » ?${warning}`)) return;
    run(() => deleteAccountAction(account.id));
  }

  return (
    <div className="space-y-4">
      {mode.kind === "create" ? (
        <Card className="sm:max-w-xl">
          <AccountForm onDone={close} onCancel={close} />
        </Card>
      ) : (
        <div className="flex sm:justify-end">
          <Button className="w-full sm:w-auto" onClick={() => setMode({ kind: "create" })}>
            + Ajouter un compte
          </Button>
        </div>
      )}

      {error && <p className="text-sm text-red-600">{error}</p>}

      {accounts.length === 0 && mode.kind !== "create" && (
        <EmptyState
          icon={<WalletIcon className="h-6 w-6" strokeWidth={1.5} />}
          title="Aucun compte"
          description="Crée ton premier compte (Démo, Réel ou Prop Firm)"
        />
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        {accounts.map((account) =>
          mode.kind === "edit" && mode.id === account.id ? (
            <Card key={account.id}>
              <AccountForm account={account} onDone={close} onCancel={close} />
            </Card>
          ) : (
            <Card key={account.id} className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold text-neutral-900">{account.name}</p>
                  <p className="mt-0.5 text-xs text-neutral-500">
                    {account.broker} · {account.tradesCount} trade{account.tradesCount > 1 ? "s" : ""}
                  </p>
                </div>
                <div className="text-right">
                  <Badge tone={TYPE_TONES[account.type]}>{ACCOUNT_TYPE_LABELS[account.type]}</Badge>
                  <p className="mt-1 text-sm font-medium text-neutral-700">
                    {account.initialBalance.toLocaleString("fr-FR")} {account.currency}
                  </p>
                </div>
              </div>

              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={pending}
                  onClick={() => setMode({ kind: "edit", id: account.id })}
                >
                  Modifier
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={pending}
                  className="text-red-600"
                  onClick={() => handleDelete(account)}
                >
                  Supprimer
                </Button>
              </div>
            </Card>
          ),
        )}
      </div>
    </div>
  );
}
