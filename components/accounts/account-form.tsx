"use client";

/**
 * Formulaire de création / modification d'un compte.
 * Si la prop `account` est fournie → mode modification, sinon → création.
 * React Hook Form gère les champs, Zod valide (même schéma que le serveur),
 * puis la Server Action fait le vrai travail.
 */
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Field, inputClass } from "@/components/ui/field";
import { accountSchema, type AccountInput } from "@/lib/validations/account";
import { ACCOUNT_TYPES, ACCOUNT_TYPE_LABELS } from "@/lib/trade-options";
import { createAccountAction, updateAccountAction } from "@/app/(app)/accounts/actions";
import type { AccountItem } from "./types";

type Props = {
  account?: AccountItem;
  /** Appelée après un enregistrement réussi (ferme le formulaire). */
  onDone: () => void;
  onCancel: () => void;
};

export function AccountForm({ account, onDone, onCancel }: Props) {
  const [serverError, setServerError] = useState<string>();
  const [pending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AccountInput>({
    resolver: zodResolver(accountSchema),
    defaultValues: account
      ? {
          name: account.name,
          broker: account.broker,
          type: account.type,
          currency: account.currency,
          initialBalance: account.initialBalance,
        }
      : { name: "", broker: "", type: "DEMO", currency: "USD", initialBalance: 0 },
  });

  const onSubmit = (values: AccountInput) => {
    setServerError(undefined);
    startTransition(async () => {
      const result = account
        ? await updateAccountAction(account.id, values)
        : await createAccountAction(values);
      if (result.error) setServerError(result.error);
      else onDone();
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <p className="text-sm font-semibold">{account ? "Modifier le compte" : "Nouveau compte"}</p>

      <Field label="Nom du compte" htmlFor="name" error={errors.name?.message}>
        <input id="name" placeholder="Ex. Compte principal" className={inputClass} {...register("name")} />
      </Field>

      <Field label="Broker" htmlFor="broker" error={errors.broker?.message}>
        <input id="broker" placeholder="Ex. Exness, Deriv..." className={inputClass} {...register("broker")} />
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Type" htmlFor="type" error={errors.type?.message}>
          <select id="type" className={inputClass} {...register("type")}>
            {ACCOUNT_TYPES.map((t) => (
              <option key={t} value={t}>
                {ACCOUNT_TYPE_LABELS[t]}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Devise" htmlFor="currency" error={errors.currency?.message}>
          <input
            id="currency"
            maxLength={3}
            placeholder="USD"
            className={`${inputClass} uppercase`}
            {...register("currency")}
          />
        </Field>
      </div>

      <Field label="Solde initial" htmlFor="initialBalance" error={errors.initialBalance?.message}>
        <input
          id="initialBalance"
          type="number"
          step="0.01"
          className={inputClass}
          // valueAsNumber : on reçoit un nombre, pas un texte.
          {...register("initialBalance", { valueAsNumber: true })}
        />
      </Field>

      {serverError && <p className="text-sm text-red-600">{serverError}</p>}

      <div className="flex gap-2">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={pending}>
          Annuler
        </Button>
        <Button type="submit" fullWidth disabled={pending}>
          {pending ? "Enregistrement…" : "Enregistrer"}
        </Button>
      </div>
    </form>
  );
}
