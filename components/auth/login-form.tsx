"use client";

/**
 * Formulaire de connexion. Client Component : React Hook Form gère les champs,
 * Zod valide, puis `loginAction` (Server Action) vérifie le mot de passe sur le serveur.
 * `useTransition` fournit `pending` pour désactiver le bouton pendant l'appel.
 */

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, type LoginInput } from "@/lib/validations/auth";
import { loginAction } from "@/app/(auth)/actions";
import { FormField } from "@/components/ui/form-field";

export function LoginForm() {
  const [serverError, setServerError] = useState<string>();
  const [pending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({ resolver: zodResolver(loginSchema) });

  const onSubmit = (values: LoginInput) => {
    setServerError(undefined);
    startTransition(async () => {
      const result = await loginAction(values);
      if (result?.error) setServerError(result.error);
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <FormField id="email" label="Email" type="email" autoComplete="email"
        error={errors.email?.message} {...register("email")} />
      <FormField id="password" label="Mot de passe" type="password" autoComplete="current-password"
        error={errors.password?.message} {...register("password")} />
      {serverError && <p className="text-sm text-red-600">{serverError}</p>}
      <button type="submit" disabled={pending}
        className="w-full rounded-lg bg-black px-4 py-2.5 text-sm font-medium text-white transition hover:bg-neutral-800 disabled:opacity-60">
        {pending ? "Connexion…" : "Se connecter"}
      </button>
    </form>
  );
}
