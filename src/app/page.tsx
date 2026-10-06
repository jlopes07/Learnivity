import { redirect } from "next/navigation";
import { getCurrentUser } from "@/server/auth/session";

/** Raiz: envia o usuário ao início (logado) ou ao login. */
export default async function RootPage() {
  redirect((await getCurrentUser()) ? "/dashboard" : "/login");
}
