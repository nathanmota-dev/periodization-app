import Link from "next/link";

import { LogoutButton } from "@/app/components/logout-button";
import {
  MiniLabel,
  MobileShell,
  SurfaceCard,
} from "@/app/components/mobile-ui";
import { getProfile } from "@/lib/profile/profile.service";

import { AdminExercisesPanel } from "./admin-exercises-panel";

function formatTheme(theme: "dark" | "light") {
  return theme === "dark" ? "Escuro" : "Claro";
}

export default async function Profile() {
  const profile = await getProfile();
  const { user, totals } = profile;
  const settings = [
    ["Unidade de carga", user.preferences.loadUnit.toUpperCase()],
    ["Tema", formatTheme(user.preferences.theme)],
    ["Descanso padrão", `${user.preferences.defaultRestSeconds} segundos`],
  ];
  const profileTotals = [
    [String(totals.workouts), "Treinos"],
    [String(totals.validSets), "Séries válidas"],
    [String(totals.prs), "PRs"],
  ];
  const isAdmin = user.role === "admin";

  return (
    <MobileShell activeNav="profile">
      <div className="px-4 pb-28 pt-6">
        <header className="text-center">
          <div className="mx-auto grid h-20 w-20 place-items-center rounded-3xl border border-[#214e9d] bg-[#0d1c3a] text-[28px] font-black text-[#2f7bff]">
            {user.initials}
          </div>
          <h1 className="mt-4 text-[25px] font-black leading-7 tracking-[-0.06em]">
            {user.name}
          </h1>
          <p className="mt-1 text-sm text-[#aeb6c7]">{user.email}</p>
        </header>

        <section className="mt-6 grid grid-cols-3 gap-2">
          {profileTotals.map(([value, label]) => (
            <SurfaceCard className="px-3 py-4 text-center" key={label}>
              <p className="text-[25px] font-black leading-none tracking-[-0.05em]">
                {value}
              </p>
              <p className="mt-2 text-[11px] font-black uppercase text-[#aeb6c7]">
                {label}
              </p>
            </SurfaceCard>
          ))}
        </section>

        <SurfaceCard className="mt-5 border-l-[3px] border-l-[#2f7bff] bg-[#08090c] px-4 py-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <MiniLabel className="text-[#2f7bff]">Relatório</MiniLabel>
              <h2 className="mt-1 text-[18px] font-black">Estatísticas</h2>
              <p className="mt-1 text-sm text-[#aeb6c7]">
                Frequência, séries válidas e PRs.
              </p>
            </div>
            <Link
              className="rounded bg-[#3268df] px-3 py-2 text-xs font-black uppercase text-[#071018]"
              href="/stats"
            >
              Abrir
            </Link>
          </div>
        </SurfaceCard>

        <section className="mt-6">
          <h2 className="text-[20px] font-black leading-6 tracking-[-0.04em]">
            Preferências
          </h2>
          <div className="mt-4 overflow-hidden rounded-xl border border-[#282a31] bg-[#101116]">
            {settings.map(([label, value]) => (
              <div
                className="flex items-center justify-between border-b border-[#24262d] px-4 py-4 last:border-b-0"
                key={label}
              >
                <span className="text-sm font-black">{label}</span>
                <span className="text-sm font-semibold text-[#aeb6c7]">
                  {value}
                </span>
              </div>
            ))}
          </div>
        </section>

        {isAdmin ? (
          <AdminExercisesPanel />
        ) : (
          <SurfaceCard className="mt-5 px-4 py-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-[17px] font-black">Área admin</h2>
                <p className="mt-1 text-sm text-[#aeb6c7]">
                  Gerenciamento de exercícios globais disponível apenas para
                  administradores.
                </p>
              </div>
              <span className="shrink-0 rounded bg-[#24262d] px-3 py-1 text-xs font-black uppercase text-[#b8bfce]">
                Bloqueado
              </span>
            </div>
          </SurfaceCard>
        )}

        <LogoutButton />
      </div>
    </MobileShell>
  );
}
