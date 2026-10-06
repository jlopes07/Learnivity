"use client";

import { useActionState } from "react";
import { Lock } from "lucide-react";
import { resetPasswordAction } from "@/server/auth/auth.actions";
import { initialFormState } from "@/lib/form-state";
import { Field } from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { Alert } from "@/components/ui/primitives";
import styles from "../auth.module.css";

export function ResetPasswordForm({ token }: { token: string }) {
  const [state, action] = useActionState(resetPasswordAction, initialFormState);

  return (
    <form action={action} className={styles.form} noValidate>
      {state.error && <Alert tone="danger" title={state.error} />}
      <input type="hidden" name="token" value={token} />
      <Field
        label="Nova senha"
        name="password"
        type="password"
        autoComplete="new-password"
        icon={<Lock />}
        hint="Use ao menos 8 caracteres, com letras e números."
        error={state.fieldErrors?.password}
        required
        autoFocus
      />
      <Field
        label="Confirmar nova senha"
        name="confirmPassword"
        type="password"
        autoComplete="new-password"
        icon={<Lock />}
        error={state.fieldErrors?.confirmPassword}
        required
      />
      <SubmitButton size="lg" fullWidth id="reset-submit">
        Salvar nova senha
      </SubmitButton>
    </form>
  );
}
