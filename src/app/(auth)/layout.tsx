import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { getCurrentUser } from "@/server/auth/session";
import styles from "./auth.module.css";

/**
 * Layout das telas públicas de autenticação.
 * Usuário já autenticado (sessão validada no banco) vai direto ao início.
 */
export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  if (await getCurrentUser()) redirect("/dashboard");

  return (
    <div className={styles.shell}>
      <main className={styles.formSide}>
        <Link href="/login" className={styles.brand} aria-label="Learnivity — início">
          <Logo size={38} />
        </Link>
        <div className={styles.formWrap}>{children}</div>
        <p className={styles.footer}>© {new Date().getFullYear()} Learnivity · Aprenda no seu ritmo</p>
      </main>

      <aside className={styles.visualSide} aria-hidden>
        <div className={styles.visualInner}>
          <Image
            src="/images/auth-illustration.jpg"
            alt=""
            fill
            priority
            sizes="(max-width: 1024px) 0px, 50vw"
            className={styles.visualImage}
          />
          <div className={styles.visualOverlay} />
          <div className={styles.visualCopy}>
            <h2>
              Seus cursos, <span className="gradient-text">seu ritmo</span>.
            </h2>
            <ul>
              <li>
                <CheckCircle2 /> Progresso salvo automaticamente a cada aula
              </li>
              <li>
                <CheckCircle2 /> Continue exatamente de onde parou
              </li>
              <li>
                <CheckCircle2 /> Visão clara de tudo o que falta concluir
              </li>
            </ul>
          </div>
        </div>
      </aside>
    </div>
  );
}
