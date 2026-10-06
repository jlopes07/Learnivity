import { AppShell } from "@/components/layout/AppShell";
import { requireUser } from "@/server/auth/session";

/** Todas as rotas deste grupo exigem usuário autenticado (validado no banco). */
export default async function AuthenticatedLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return <AppShell user={user}>{children}</AppShell>;
}
