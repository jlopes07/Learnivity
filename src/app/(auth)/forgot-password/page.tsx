import type { Metadata } from "next";
import Link from "next/link";
import { ForgotPasswordForm } from "./ForgotPasswordForm";
import styles from "../auth.module.css";

export const metadata: Metadata = {
  title: "Recuperar senha",
  description: "Receba um link seguro para redefinir a senha da sua conta Learnivity.",
};

export default function ForgotPasswordPage() {
  return (
    <div className={styles.card}>
      <div className={styles.heading}>
        <h1>Esqueceu a senha?</h1>
        <p>Informe seu e-mail e enviaremos um link seguro para criar uma nova senha.</p>
      </div>
      <ForgotPasswordForm />
      <p className={styles.switch}>
        Lembrou?{" "}
        <Link href="/login" className={styles.link}>
          Voltar para o login
        </Link>
      </p>
    </div>
  );
}
