import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/brand/Logo";
import { Avatar } from "@/components/ui/primitives";
import type { CurrentUser } from "@/server/auth/session";
import { MobileNav, SidebarNav } from "./Navigation";
import styles from "./AppShell.module.css";

/** Estrutura comum de todas as páginas autenticadas. */
export function AppShell({ user, children }: { user: CurrentUser; children: ReactNode }) {
  const isAdmin = user.role === "ADMIN";

  return (
    <div className={styles.shell}>
      <aside className={styles.sidebar}>
        <Link href="/dashboard" className={styles.brand} aria-label="Learnivity — início">
          <Logo size={34} />
        </Link>
        <SidebarNav isAdmin={isAdmin} />
        <Link href="/profile" className={styles.userCard}>
          <Avatar name={user.name} src={user.profileImage} size={38} />
          <div className={styles.userInfo}>
            <strong>{user.name}</strong>
            <span>{user.email}</span>
          </div>
        </Link>
      </aside>

      <header className={styles.mobileTopbar}>
        <Link href="/dashboard" aria-label="Learnivity — início">
          <Logo size={30} />
        </Link>
        <Link href="/profile" aria-label="Meu perfil">
          <Avatar name={user.name} src={user.profileImage} size={34} />
        </Link>
      </header>

      <main className={styles.main}>
        <div className={styles.content}>{children}</div>
      </main>

      <MobileNav isAdmin={isAdmin} />
    </div>
  );
}
