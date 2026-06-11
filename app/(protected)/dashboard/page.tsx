import Link from "next/link";
import { redirect } from "next/navigation";

import {
  AppIcon,
  MiniLabel,
  MobileShell,
  SurfaceCard,
} from "@/app/components/mobile-ui";
import { getCurrentUser } from "@/lib/auth/session";

const recentWorkouts = [
  {
    name: "Upper A",
    focus: "Peito & Costas",
    validSets: "18 séries",
    date: "Ontem",
    pr: "2 PR",
  },
  {
    name: "Lower B",
    focus: "Posterior & Glúteo",
    validSets: "20 séries",
    date: "Qua, 12 Out",
    pr: "1PR",
  },
  {
    name: "Push",
    focus: "Ombros & Tríceps",
    validSets: "16 séries",
    date: "Seg, 10 Out",
    pr: "3 PR",
  },
];

export default async function Dashboard() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/");
  }

  const firstName = user.name.split(" ")[0] || "Atleta";

  return (
    <MobileShell activeNav="dashboard">
      <div className="px-5 pb-28 pt-8">
        <header>
          <h1 className="text-[23px] font-black leading-7 tracking-[-0.05em] text-white">
            Bom dia, {firstName}
          </h1>
          <p className="mt-0.5 text-[15px] leading-5 text-[#aeb6c7]">
            Pronto para quebrar recordes?
          </p>
        </header>

        <section className="mt-7">
          <h2 className="text-[20px] font-black leading-6 tracking-[-0.04em]">
            Treino de Hoje
          </h2>

          <SurfaceCard className="mt-4 border-l-[3px] border-l-[#2f7bff] bg-[#08090c] px-5 py-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-[21px] font-black uppercase leading-6 tracking-[-0.03em]">
                  LOWER A
                </h3>
                <p className="mt-1 text-[16px] font-semibold text-[#b8bfce]">
                  Foco em Quadríceps
                </p>
              </div>

              <span className="rounded-md bg-[#272930] px-3 py-1.5 text-xs font-black text-[#bfc5d1]">
                6 Exercícios
              </span>
            </div>

            <div className="mt-5 flex items-center gap-4">
              <div>
                <p className="text-[12px] text-[#9aa3b5]">
                  Últimas séries válidas
                </p>
                <p className="mt-0.5 text-[15px] font-black tracking-wide">
                  18 séries
                </p>
              </div>

              <div className="h-9 w-px bg-[#282b33]" />

              <div>
                <p className="text-[12px] text-[#9aa3b5]">Duração est.</p>
                <p className="mt-0.5 text-[15px] font-black tracking-wide">
                  65 min
                </p>
              </div>
            </div>

            <Link
              className="mt-6 flex h-12 w-full items-center justify-center gap-3 rounded bg-[#3268df] text-sm font-black uppercase tracking-wide text-[#071018] shadow-[0_10px_28px_rgba(47,123,255,0.25)]"
              href="/workouts/lower-a"
            >
              <AppIcon className="h-4 w-4" name="play" />
              Iniciar Treino
            </Link>
          </SurfaceCard>
        </section>

        <section className="mt-6 grid grid-cols-2 gap-3">
          <SurfaceCard className="px-4 py-4">
            <div className="flex items-center gap-2 text-[#aeb6c7]">
              <AppIcon className="h-4 w-4" name="pulse" />
              <MiniLabel>Treinos</MiniLabel>
            </div>
            <div className="mt-2 flex items-end gap-1">
              <span className="text-[34px] font-black leading-none tracking-[-0.05em]">
                4
              </span>
              <span className="pb-1 text-[14px] font-bold text-[#b6bdcb]">
                / 5 d
              </span>
            </div>
          </SurfaceCard>

          <SurfaceCard className="px-4 py-4">
            <div className="flex items-center gap-2 text-[#aeb6c7]">
              <AppIcon className="h-4 w-4" name="trend" />
              <MiniLabel>Séries válidas</MiniLabel>
            </div>
            <div className="mt-2 flex items-end gap-1">
              <span className="text-[34px] font-black leading-none tracking-[-0.05em]">
                72
              </span>
              <span className="pb-1 text-[14px] font-bold text-[#b6bdcb]">
                séries
              </span>
            </div>
          </SurfaceCard>
        </section>

        <section className="mt-7">
          <div className="flex items-center justify-between">
            <h2 className="text-[20px] font-black leading-6 tracking-[-0.04em]">
              Últimos Treinos
            </h2>
            <Link
              className="flex items-center gap-1 text-sm font-black text-[#2f7bff]"
              href="/history"
            >
              Ver todos
              <AppIcon className="h-4 w-4" name="arrowRight" />
            </Link>
          </div>

          <div className="mt-4 space-y-3">
            {recentWorkouts.map((workout) => (
              <Link href="/history/lower-a" key={workout.name}>
                <SurfaceCard className="flex items-center justify-between px-4 py-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-[17px] font-black leading-5">
                        {workout.name}
                      </h3>
                      <span className="rounded bg-[#35124c] px-2 py-0.5 text-[10px] font-black text-[#c77dff]">
                        ↗ {workout.pr}
                      </span>
                    </div>
                    <p className="mt-2 text-[12px] text-[#b8bfce]">
                      {workout.focus}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="font-mono text-[14px] font-black tracking-wide">
                      {workout.validSets}
                    </p>
                    <p className="mt-2 text-[12px] text-[#b8bfce]">
                      {workout.date}
                    </p>
                  </div>
                </SurfaceCard>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </MobileShell>
  );
}
