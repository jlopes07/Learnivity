import type { Metadata } from "next";
import Link from "next/link";
import { RegisterForm } from "./RegisterForm";
import styles from "../auth.module.css";

export const metadata: Metadata = {
  title: "Criar conta",
  description: "Crie sua conta Learnivity e organize seus cursos em vídeo com acompanhamento automático de progresso.",
};

export default function RegisterPage() {
  return (
    <div className={styles.card}>
      <div className={styles.heading}>
        <h1>Crie sua conta</h1>
        <p>Comece a organizar seus estudos em menos de um minuto.</p>
      </div>
      <RegisterForm />
      <p className={styles.switch}>
        Já tem conta?{" "}
        <Link href="/login" className={styles.link}>
          Entrar
        </Link>
      </p>
    </div>
  );
}
