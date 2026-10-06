import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/server/db";
import { SESSION_COOKIE, SESSION_MAX_AGE_SECONDS, signSession, verifySession } from "./session-token";

/** Dados do usuário seguros para uso em páginas (sem hash de senha). */
export interface CurrentUser {
  id: string;
  name: string;
  email: string;
  profileImage: string | null;
  role: string;
  createdAt: Date;
}

export async function createSession(userId: string, sessionVersion: number) {
  const token = await signSession({ sub: userId, ver: sessionVersion });
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export async function destroySession() {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
}

/**
 * Usuário autenticado da requisição atual (memoizado por requisição).
 * Valida assinatura, expiração E a versão da sessão no banco.
 */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const jar = await cookies();
  const session = await verifySession(jar.get(SESSION_COOKIE)?.value);
  if (!session) return null;

  const user = await db.user.findUnique({
    where: { id: session.sub },
    select: { id: true, name: true, email: true, profileImage: true, role: true, createdAt: true, sessionVersion: true },
  });
  if (!user || user.sessionVersion !== session.ver) return null;

  const { sessionVersion: _ignored, ...safe } = user;
  void _ignored;
  return safe;
});

/** Exige autenticação; redireciona para o login caso contrário. */
export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

/** Exige papel de administrador. */
export async function requireAdmin(): Promise<CurrentUser> {
  const user = await requireUser();
  if (user.role !== "ADMIN") redirect("/dashboard");
  return user;
}
