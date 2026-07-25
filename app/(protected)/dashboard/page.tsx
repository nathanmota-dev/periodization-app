import Link from "next/link";

import {
  AppIcon,
  MiniLabel,
  MobileShell,
  SurfaceCard,
} from "@/app/components/mobile-ui";
import { fetchProtectedApi } from "@/app/internal-api";
import {
  dashboardResponseSchema,
  type DashboardResponseDto,
  type DashboardWorkoutDto,
  type RecentWorkoutDto,
} from "@/lib/dashboard/dtos";

import { StartWorkoutButton } from "../workouts/start-workout-button";

function pluralize(value: number, singular: string, plural: string) {
  return value === 1 ? singular : plural;
}

function workoutHref(workout: DashboardWorkoutDto) {
  return `/workouts/${workout.templateId}`;
}

function prLabel(prCount: number) {
  return `${prCount} ${pluralize(prCount, "PR", "PRs")}`;
}

function lastPerformedText(workout: DashboardWorkoutDto) {
  if (workout.daysSinceLastPerformed === undefined) {
    return "Nunca feito";
  }

  if (workout.daysSinceLastPerformed === 0) {
    return "Feito hoje";
  }

  if (workout.daysSinceLastPerformed === 1) {
    return "Feito ontem";
  }

  return `${workout.daysSinceLastPerformed} dias sem fazer`;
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
          <p className="mt-1 text-[12px] font-bold text-[#8f98aa]">
            {lastPerformedText(workout)}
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

      <StartWorkoutButton
        className="mt-6 flex h-12 w-full items-center justify-center gap-3 rounded bg-[#3268df] text-sm font-black uppercase tracking-wide text-[#071018] shadow-[0_10px_28px_rgba(47,123,255,0.25)] disabled:opacity-60"
        templateId={workout.templateId}
      >
        <AppIcon className="h-4 w-4" name="play" />
        Iniciar Treino
      </StartWorkoutButton>

      <Link
        className="mt-3 inline-flex items-center gap-2 text-sm font-black text-[#2f7bff]"
        href={workoutHref(workout)}
      >
        Abrir template
        <AppIcon className="h-4 w-4" name="arrowRight" />
      </Link>
    </SurfaceCard>
  );
}

function RecentWorkoutCard({ workout }: { workout: RecentWorkoutDto }) {
  return (
    <Link href={`/history/${workout.sessionId}`}>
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
  const dashboard: DashboardResponseDto = await fetchProtectedApi(
    "/api/dashboard",
    dashboardResponseSchema,
  );

  return (
    <MobileShell activeNav="dashboard">
      <div className="px-5 pb-28 pt-8 lg:mx-auto lg:max-w-[1180px] lg:px-10 lg:pb-12 lg:pt-10">
        <header className="lg:flex lg:items-end lg:justify-between">
          <h1 className="text-[23px] font-black leading-7 tracking-[-0.05em] text-white">
            Bom dia, {dashboard.greetingName}
          </h1>
          <p className="mt-0.5 text-[15px] leading-5 text-[#aeb6c7]">
            Pronto para quebrar recordes?
          </p>
        </header>

        <div className="lg:grid lg:grid-cols-[minmax(0,1.35fr)_minmax(280px,0.65fr)] lg:gap-6">
        <section className="mt-7 lg:mt-8">
          <h2 className="text-[20px] font-black leading-6 tracking-[-0.04em]">
            Treino de Hoje
          </h2>

          <TodayWorkoutCard workout={dashboard.todayWorkout} />
        </section>

        <section className="mt-6 grid grid-cols-2 gap-3 lg:mt-8 lg:grid-cols-1">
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
        </div>

        <section className="mt-7 lg:mt-10">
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

          <div className="mt-4 space-y-3 lg:grid lg:grid-cols-2 lg:gap-3 lg:space-y-0">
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
