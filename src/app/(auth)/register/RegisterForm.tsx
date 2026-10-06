"use client";

import { useActionState } from "react";
import { Lock, Mail, User } from "lucide-react";
import { registerAction } from "@/server/auth/auth.actions";
import { initialFormState } from "@/lib/form-state";
import { Field } from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { Alert } from "@/components/ui/primitives";
import styles from "../auth.module.css";

export function RegisterForm() {
  const [state, action] = useActionState(registerAction, initialFormState);

  return (
    <form action={action} className={styles.form} noValidate>
      {state.error && <Alert tone="danger" title={state.error} />}
      <Field
        label="Nome"
        name="name"
        autoComplete="name"
        placeholder="Como devemos te chamar?"
        icon={<User />}
        defaultValue={state.values?.name}
        error={state.fieldErrors?.name}
        required
        autoFocus
      />
      <Field
        label="E-mail"
        name="email"
        type="email"
        autoComplete="email"
        placeholder="voce@exemplo.com"
        icon={<Mail />}
        defaultValue={state.values?.email}
        error={state.fieldErrors?.email}
        required
      />
      <Field
        label="Senha"
        name="password"
        type="password"
        autoComplete="new-password"
        placeholder="Mínimo 8 caracteres"
        icon={<Lock />}
        hint="Use ao menos 8 caracteres, com letras e números."
        error={state.fieldErrors?.password}
        required
      />
      <Field
        label="Confirmar senha"
        name="confirmPassword"
        type="password"
        autoComplete="new-password"
        placeholder="Repita a senha"
        icon={<Lock />}
        error={state.fieldErrors?.confirmPassword}
        required
      />
      <SubmitButton size="lg" fullWidth id="register-submit">
        Criar minha conta
      </SubmitButton>
    </form>
  );
}
