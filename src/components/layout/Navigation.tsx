"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Home, LayoutDashboard, LogOut, Settings2, UserRound } from "lucide-react";
import { logoutAction } from "@/server/auth/auth.actions";
import styles from "./AppShell.module.css";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Início", icon: Home },
  { href: "/courses", label: "Meus cursos", icon: BookOpen },
  { href: "/profile", label: "Perfil", icon: UserRound },
] as const;

const ADMIN_ITEM = { href: "/admin", label: "Administração", icon: Settings2 } as const;

function useIsActive() {
  const pathname = usePathname();
  return (href: string) => pathname === href || pathname.startsWith(`${href}/`);
}

/** Navegação lateral (desktop/tablet). */
export function SidebarNav({ isAdmin }: { isAdmin: boolean }) {
  const isActive = useIsActive();
  const items = isAdmin ? [...NAV_ITEMS, ADMIN_ITEM] : NAV_ITEMS;

  return (
    <nav className={styles.nav} aria-label="Navegação principal">
      <span className={styles.navCaption}>
        <LayoutDashboard /> Menu
      </span>
      {items.map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          className={`${styles.navLink} ${isActive(href) ? styles.active : ""}`}
          aria-current={isActive(href) ? "page" : undefined}
          id={`nav-${href.slice(1)}`}
        >
          <Icon />
          <span>{label}</span>
        </Link>
      ))}
      <form action={logoutAction} className={styles.logoutForm}>
        <button type="submit" className={styles.navLink} id="nav-logout">
          <LogOut />
          <span>Sair</span>
        </button>
      </form>
    </nav>
  );
}

/** Barra inferior (celular). */
export function MobileNav({ isAdmin }: { isAdmin: boolean }) {
  const isActive = useIsActive();
  const items = isAdmin ? [...NAV_ITEMS, { ...ADMIN_ITEM, label: "Admin" }] : NAV_ITEMS;

  return (
    <nav className={styles.mobileNav} aria-label="Navegação principal">
      {items.map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          className={`${styles.mobileLink} ${isActive(href) ? styles.mobileActive : ""}`}
          aria-current={isActive(href) ? "page" : undefined}
        >
          <Icon />
          <span>{label.replace("Meus cursos", "Cursos")}</span>
        </Link>
      ))}
      <form action={logoutAction} className={styles.mobileLink}>
        <button type="submit" aria-label="Sair">
          <LogOut />
          <span>Sair</span>
        </button>
      </form>
    </nav>
  );
}
