import { requireUser } from "@/server/auth/session";

export default async function DashboardPage() {
  const user = await requireUser();
  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>Olá, {user.name.split(" ")[0]}!</h1>
          <p>Seu painel de estudos está sendo preparado.</p>
        </div>
      </header>
    </div>
  );
}
