import { ChartColumn, ChevronRight } from "lucide-react";
import Link from "next/link";

import { AppShell } from "@/app/components/app-shell";
import { LogoutButton } from "@/app/components/logout-button";
import { InstallApp } from "@/app/components/pwa";
import { Card, Figure, PageHeader } from "@/app/components/ui";
import { UserAvatar } from "@/app/components/user-avatar";
import { loadProtected } from "@/app/protected-data";
import { getProfile } from "@/lib/profile/profile.service";

import { AdminExercisesPanel } from "./admin-exercises-panel";

export default async function Profile() {
  const profile = await loadProtected(getProfile());
  const { user, totals } = profile;
  const settings = [
    ["Unidade de carga", user.preferences.loadUnit],
    ["Descanso padrão", `${user.preferences.defaultRestSeconds} segundos`],
  ];

  return (
    <AppShell active="profile">
      <PageHeader title="Perfil" />

      <div className="mt-7 grid grid-cols-1 items-start gap-3 lg:grid-cols-[minmax(0,1.3fr)_minmax(320px,1fr)]">
        <Card className="p-6">
          <div className="flex items-center gap-5">
            <UserAvatar className="size-20 text-2xl" />
            <div className="min-w-0">
              <h2 className="type-heading break-words">{user.name}</h2>
              <p className="mt-1 truncate text-chalk-3">{user.email}</p>
            </div>
          </div>
          <div className="mt-8 flex flex-wrap gap-x-10 gap-y-5">
            <Figure
              label={totals.workouts === 1 ? "treino" : "treinos"}
              value={totals.workouts}
            />
            <Figure label="séries válidas" value={totals.validSets} />
            <Figure
              label={totals.prs === 1 ? "recorde" : "recordes"}
              value={totals.prs}
            />
          </div>
        </Card>

        <div className="grid gap-3">
          <Link
            className="flex items-center gap-4 rounded-card bg-surface p-5 font-bold transition-colors hover:bg-surface-2"
            href="/stats"
          >
            <ChartColumn className="size-5 text-chalk-2" strokeWidth={1.75} />
            <span className="flex-1">Estatísticas</span>
            <ChevronRight className="size-5 text-chalk-3" />
          </Link>
          <Card className="px-5">
            <dl className="divide-y divide-line">
              {settings.map(([label, value]) => (
                <div
                  className="flex items-center justify-between gap-4 py-4"
                  key={label}
                >
                  <dt className="text-chalk-2">{label}</dt>
                  <dd className="font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
          </Card>
          <InstallApp />
          <LogoutButton />
        </div>
      </div>

      {user.role === "admin" ? <AdminExercisesPanel /> : null}
    </AppShell>
  );
}
