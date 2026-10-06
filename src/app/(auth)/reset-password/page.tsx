import type { Metadata } from "next";
import Link from "next/link";
import { isResetTokenValid } from "@/server/auth/auth.service";
import { Alert } from "@/components/ui/primitives";
import { ButtonLink } from "@/components/ui/Button";
import { ResetPasswordForm } from "./ResetPasswordForm";
import styles from "../auth.module.css";

export const metadata: Metadata = {
  title: "Redefinir senha",
  description: "Defina uma nova senha para sua conta Learnivity.",
  robots: { index: false },
};

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  const valid = !!token && (await isResetTokenValid(token));

  return (
    <div className={styles.card}>
      <div className={styles.heading}>
        <h1>Nova senha</h1>
        <p>Escolha uma senha forte que você não usa em outros sites.</p>
      </div>
      {valid ? (
        <ResetPasswordForm token={token!} />
      ) : (
        <>
          <Alert tone="danger" title="Link inválido ou expirado">
            Por segurança, os links de redefinição valem por 1 hora e só podem ser usados uma vez.
          </Alert>
          <ButtonLink href="/forgot-password" size="lg" fullWidth>
            Solicitar novo link
          </ButtonLink>
        </>
      )}
      <p className={styles.switch}>
        <Link href="/login" className={styles.link}>
          Voltar para o login
        </Link>
      </p>
    </div>
  );
}
