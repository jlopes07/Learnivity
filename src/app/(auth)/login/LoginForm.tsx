"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Lock, Mail } from "lucide-react";
import { loginAction } from "@/server/auth/auth.actions";
import { initialFormState } from "@/lib/form-state";
import { Field } from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { Alert } from "@/components/ui/primitives";
import styles from "../auth.module.css";

export function LoginForm({ next, resetDone }: { next?: string; resetDone?: boolean }) {
  const [state, action] = useActionState(loginAction, initialFormState);

  return (
    <form action={action} className={styles.form} noValidate>
      {resetDone && !state.error && (
        <Alert tone="success" title="Senha redefinida">
          Entre com sua nova senha.
        </Alert>
      )}
      {state.error && <Alert tone="danger" title={state.error} />}
      <input type="hidden" name="next" value={next ?? ""} />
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
        autoFocus
      />
      <Field
        label="Senha"
        name="password"
        type="password"
        autoComplete="current-password"
        placeholder="••••••••"
        icon={<Lock />}
        error={state.fieldErrors?.password}
        required
      />
      <div className={styles.rowBetween}>
        <Link href="/forgot-password" className={styles.link}>
          Esqueci minha senha
        </Link>
      </div>
      <SubmitButton size="lg" fullWidth id="login-submit">
        Entrar
      </SubmitButton>
    </form>
  );
}
