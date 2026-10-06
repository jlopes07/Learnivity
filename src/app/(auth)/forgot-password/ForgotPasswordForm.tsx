"use client";

import { useActionState } from "react";
import { Mail } from "lucide-react";
import { forgotPasswordAction } from "@/server/auth/auth.actions";
import { initialFormState } from "@/lib/form-state";
import { Field } from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { Alert } from "@/components/ui/primitives";
import styles from "../auth.module.css";

export function ForgotPasswordForm() {
  const [state, action] = useActionState(forgotPasswordAction, initialFormState);

  if (state.success) {
    return <Alert tone="success" title="Verifique seu e-mail">{state.success}</Alert>;
  }

  return (
    <form action={action} className={styles.form} noValidate>
      {state.error && <Alert tone="danger" title={state.error} />}
      <Field
        label="E-mail da conta"
        name="email"
        type="email"
        autoComplete="email"
        placeholder="voce@exemplo.com"
        icon={<Mail />}
        defaultValue={state.values?.email}
        error={state.fieldErrors?.email}
        required
        autoFocus
      />
      <SubmitButton size="lg" fullWidth id="forgot-submit">
        Enviar link de redefinição
      </SubmitButton>
    </form>
  );
}
