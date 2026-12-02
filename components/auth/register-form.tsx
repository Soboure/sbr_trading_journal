"use client";

/**
 * Formulaire d'inscription. Même principe que le formulaire de connexion :
 * validation Zod dans le navigateur (confort), puis `registerAction` (Server Action)
 * revalide côté serveur et crée le compte.
 */

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { registerSchema, type RegisterInput } from "@/lib/validations/auth";
import { registerAction } from "@/app/(auth)/actions";
import { FormField } from "@/components/ui/form-field";

export function RegisterForm() {
  const [serverError, setServerError] = useState<string>();
  const [pending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterInput>({ resolver: zodResolver(registerSchema) });

  const onSubmit = (values: RegisterInput) => {
    setServerError(undefined);
    startTransition(async () => {
      const result = await registerAction(values);
      if (result?.error) setServerError(result.error);
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <FormField id="name" label="Nom" autoComplete="name"
        error={errors.name?.message} {...register("name")} />
      <FormField id="email" label="Email" type="email" autoComplete="email"
        error={errors.email?.message} {...register("email")} />
      <FormField id="password" label="Mot de passe" type="password" autoComplete="new-password"
        error={errors.password?.message} {...register("password")} />
      <FormField id="confirmPassword" label="Confirmer le mot de passe" type="password" autoComplete="new-password"
        error={errors.confirmPassword?.message} {...register("confirmPassword")} />
      {serverError && <p className="text-sm text-red-600">{serverError}</p>}
      <button type="submit" disabled={pending}
        className="w-full rounded-lg bg-black px-4 py-2.5 text-sm font-medium text-white transition hover:bg-neutral-800 disabled:opacity-60">
        {pending ? "Création…" : "Créer mon compte"}
      </button>
    </form>
  );
}
