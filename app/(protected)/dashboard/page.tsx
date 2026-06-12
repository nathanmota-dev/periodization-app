import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import {
  AppIcon,
  MiniLabel,
  MobileShell,
  SurfaceCard,
} from "@/app/components/mobile-ui";
import {
  dashboardResponseSchema,
  type DashboardResponseDto,
  type DashboardWorkoutDto,
  type RecentWorkoutDto,
} from "@/lib/dashboard/dtos";

function pluralize(value: number, singular: string, plural: string) {
  return value === 1 ? singular : plural;
}

function workoutHref(workout: DashboardWorkoutDto) {
  return `/workouts/${workout.slug}`;
}

function prLabel(prCount: number) {
  return `${prCount} ${pluralize(prCount, "PR", "PRs")}`;
}

async function dashboardApiUrl() {
  const requestHeaders = await headers();
  const host =
    requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host");
  const protocol = requestHeaders.get("x-forwarded-proto") ?? "http";
  const origin = host ? `${protocol}://${host}` : "http://localhost:3000";

  return {
    cookie: requestHeaders.get("cookie"),
    url: new URL("/api/dashboard", origin).toString(),
  };
}

async function getDashboardFromApi(): Promise<DashboardResponseDto> {
  const { cookie, url } = await dashboardApiUrl();
  const response = await fetch(url, {
    cache: "no-store",
    headers: cookie ? { cookie } : undefined,
  });

  if (response.status === 401) {
    redirect("/");
  }

  if (!response.ok) {
    throw new Error(`Failed to load dashboard data: ${response.status}`);
  }

  return dashboardResponseSchema.parse(await response.json());
}

function TodayWorkoutCard({
  workout,
}: {
  workout: DashboardWorkoutDto | null;
}) {
  if (!workout) {
    return (
      <SurfaceCard className="mt-4 border-l-[3px] border-l-[#2f7bff] bg-[#08090c] px-5 py-5">
        <div>
          <h3 className="text-[21px] font-black uppercase leading-6 tracking-[-0.03em]">
            Sem treino sugerido
          </h3>
          <p className="mt-1 text-[16px] font-semibold text-[#b8bfce]">
            Crie um template para começar.
          </p>
        </div>

        <Link
          className="mt-6 flex h-12 w-full items-center justify-center gap-3 rounded bg-[#3268df] text-sm font-black uppercase tracking-wide text-[#071018] shadow-[0_10px_28px_rgba(47,123,255,0.25)]"
          href="/workouts"
        >
          <AppIcon className="h-4 w-4" name="plus" />
          Ver Treinos
        </Link>
      </SurfaceCard>
    );
  }

  return (
    <SurfaceCard className="mt-4 border-l-[3px] border-l-[#2f7bff] bg-[#08090c] px-5 py-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-[21px] font-black uppercase leading-6 tracking-[-0.03em]">
            {workout.name}
          </h3>
          <p className="mt-1 text-[16px] font-semibold text-[#b8bfce]">
            {workout.focus}
          </p>
        </div>

        <span className="rounded-md bg-[#272930] px-3 py-1.5 text-xs font-black text-[#bfc5d1]">
          {workout.exerciseCount}{" "}
          {pluralize(workout.exerciseCount, "Exercício", "Exercícios")}
        </span>
      </div>

      <div className="mt-5 flex items-center gap-4">
        <div>
          <p className="text-[12px] text-[#9aa3b5]">
            Últimas séries válidas
          </p>
          <p className="mt-0.5 text-[15px] font-black tracking-wide">
            {workout.lastValidSetCount} séries
          </p>
        </div>

        <div className="h-9 w-px bg-[#282b33]" />

        <div>
          <p className="text-[12px] text-[#9aa3b5]">Duração est.</p>
          <p className="mt-0.5 text-[15px] font-black tracking-wide">
            {workout.estimatedDurationMinutes} min
          </p>
        </div>
      </div>

      <Link
        className="mt-6 flex h-12 w-full items-center justify-center gap-3 rounded bg-[#3268df] text-sm font-black uppercase tracking-wide text-[#071018] shadow-[0_10px_28px_rgba(47,123,255,0.25)]"
        href={workoutHref(workout)}
      >
        <AppIcon className="h-4 w-4" name="play" />
        Iniciar Treino
      </Link>
    </SurfaceCard>
  );
}

function RecentWorkoutCard({ workout }: { workout: RecentWorkoutDto }) {
  return (
    <Link href="/history">
      <SurfaceCard className="flex items-center justify-between px-4 py-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-[17px] font-black leading-5">
              {workout.templateName}
            </h3>
            {workout.prCount > 0 ? (
              <span className="rounded bg-[#35124c] px-2 py-0.5 text-[10px] font-black text-[#c77dff]">
                ↗ {prLabel(workout.prCount)}
              </span>
            ) : null}
          </div>
          <p className="mt-2 text-[12px] text-[#b8bfce]">{workout.focus}</p>
        </div>

        <div className="text-right">
          <p className="font-mono text-[14px] font-black tracking-wide">
            {workout.validSetCount} séries
          </p>
          <p className="mt-2 text-[12px] text-[#b8bfce]">
            {workout.dateLabel}
          </p>
        </div>
      </SurfaceCard>
    </Link>
  );
}

export default async function Dashboard() {
  const dashboard = await getDashboardFromApi();

  return (
    <MobileShell activeNav="dashboard">
      <div className="px-5 pb-28 pt-8">
        <header>
          <h1 className="text-[23px] font-black leading-7 tracking-[-0.05em] text-white">
            Bom dia, {dashboard.greetingName}
          </h1>
          <p className="mt-0.5 text-[15px] leading-5 text-[#aeb6c7]">
            Pronto para quebrar recordes?
          </p>
        </header>

        <section className="mt-7">
          <h2 className="text-[20px] font-black leading-6 tracking-[-0.04em]">
            Treino de Hoje
          </h2>

          <TodayWorkoutCard workout={dashboard.todayWorkout} />
        </section>

        <section className="mt-6 grid grid-cols-2 gap-3">
          <SurfaceCard className="px-4 py-4">
            <div className="flex items-center gap-2 text-[#aeb6c7]">
              <AppIcon className="h-4 w-4" name="pulse" />
              <MiniLabel>Treinos</MiniLabel>
            </div>
            <div className="mt-2 flex items-end gap-1">
              <span className="text-[34px] font-black leading-none tracking-[-0.05em]">
                {dashboard.weekSummary.workoutsCompleted}
              </span>
              <span className="pb-1 text-[14px] font-bold text-[#b6bdcb]">
                / {dashboard.weekSummary.targetWorkoutDays} d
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
                {dashboard.weekSummary.validSets}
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
            {dashboard.recentWorkouts.length > 0 ? (
              dashboard.recentWorkouts.map((workout) => (
                <RecentWorkoutCard
                  key={workout.sessionId}
                  workout={workout}
                />
              ))
            ) : (
              <SurfaceCard className="px-4 py-4">
                <p className="text-[14px] font-semibold text-[#b8bfce]">
                  Nenhum treino concluído ainda.
                </p>
              </SurfaceCard>
            )}
          </div>
        </section>
      </div>
    </MobileShell>
  );
}
