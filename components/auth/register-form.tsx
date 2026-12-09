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
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";

type Props = {
  /** "landing" : grands champs, mots de passe côte à côte et bouton en pilule (page d'accueil). */
  variant?: "default" | "landing";
};

export function RegisterForm({ variant = "default" }: Props) {
  const landing = variant === "landing";
  const size = landing ? "lg" : "md";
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
    <form onSubmit={handleSubmit(onSubmit)} className={landing ? "space-y-5" : "space-y-4"}>
      <FormField id="name" label="Nom" autoComplete="name" size={size}
        error={errors.name?.message} {...register("name")} />
      <FormField id="email" label="Email" type="email" autoComplete="email" size={size}
        error={errors.email?.message} {...register("email")} />
      <div className={landing ? "grid gap-5 sm:grid-cols-2" : "space-y-4"}>
        <FormField id="password" label="Mot de passe" type="password" autoComplete="new-password" size={size}
          error={errors.password?.message} {...register("password")} />
        <FormField id="confirmPassword" label={landing ? "Confirmation" : "Confirmer le mot de passe"} type="password" autoComplete="new-password" size={size}
          error={errors.confirmPassword?.message} {...register("confirmPassword")} />
      </div>
      {serverError && <p className="text-sm text-red-600">{serverError}</p>}
      <Button type="submit" fullWidth size={landing ? "lg" : "md"} pill={landing} disabled={pending}>
        {pending ? "Création…" : landing ? "Créer mon journal gratuit" : "Créer mon compte"}
      </Button>
    </form>
  );
}
