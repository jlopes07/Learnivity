import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "./LoginForm";
import styles from "../auth.module.css";

export const metadata: Metadata = {
  title: "Entrar",
  description: "Acesse sua conta Learnivity e continue seus estudos de onde parou.",
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; reset?: string }> }) {
  const { next, reset } = await searchParams;
  return (
    <div className={styles.card}>
      <div className={styles.heading}>
        <h1>Bem-vindo de volta 👋</h1>
        <p>Entre para continuar seus estudos.</p>
      </div>
      <LoginForm next={next} resetDone={reset === "1"} />
      <p className={styles.switch}>
        Ainda não tem conta?{" "}
        <Link href="/register" className={styles.link}>
          Criar conta grátis
        </Link>
      </p>
    </div>
  );
}
