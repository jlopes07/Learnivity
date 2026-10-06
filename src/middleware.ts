import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySession } from "@/server/auth/session-token";

/**
 * Proteção de rotas (camada 1 — rápida, na borda).
 * A camada 2 (requireUser/requireAdmin) revalida no servidor contra o banco.
 */
const PROTECTED_PREFIXES = ["/dashboard", "/courses", "/profile", "/admin", "/api/lessons"];

export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const session = await verifySession(request.cookies.get(SESSION_COOKIE)?.value);

  const isProtected = PROTECTED_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  if (isProtected && !session) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
    }
    const url = new URL("/login", request.url);
    url.searchParams.set("next", pathname + search);
    return NextResponse.redirect(url);
  }

  // Usuários já autenticados que abrem /login etc. são redirecionados no layout
  // (src/app/(auth)/layout.tsx), que valida a sessão contra o banco — isso evita
  // loops quando um token tem assinatura válida mas foi revogado.
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.svg|images/).*)"],
};
