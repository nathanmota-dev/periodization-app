import { ArrowRight, ChartColumn, Play, Plus } from "lucide-react";
import Link from "next/link";

import { AppShell } from "@/app/components/app-shell";
import { BodyMap, toIntensity } from "@/app/components/body-map";
import { Plate, PlateChip } from "@/app/components/plate";
import {
  buttonClass,
  Card,
  cn,
  EmptyState,
  Figure,
  iconButtonClass,
  PrBadge,
  SectionHeading,
  textLinkClass,
} from "@/app/components/ui";
import { dayKey, greeting, weekDays } from "@/app/dates";
import { fetchProtectedApi } from "@/app/internal-api";
import { plateEngraving, workoutPlate } from "@/app/plates";
import {
  dashboardResponseSchema,
  statsOverviewResponseSchema,
  type DashboardWorkoutDto,
  type DashboardWeekSummaryDto,
  type RecentWorkoutDto,
  type StatsOverviewResponseDto,
} from "@/lib/dashboard/dtos";
import {
  activeWorkoutSessionResponseSchema,
  listWorkoutSessionsResponseSchema,
  type ListWorkoutSessionsResponseDto,
  type WorkoutSessionDto,
} from "@/lib/workouts/dtos";

import { StartWorkoutButton } from "../workouts/start-workout-button";

function pluralize(value: number, singular: string, plural: string) {
  return value === 1 ? singular : plural;
}

function lastPerformedText(workout: DashboardWorkoutDto) {
  if (workout.daysSinceLastPerformed === undefined) {
    return "Primeira vez neste treino";
  }

  if (workout.daysSinceLastPerformed === 0) {
    return "Feito hoje";
  }

  if (workout.daysSinceLastPerformed === 1) {
    return "Feito ontem";
  }

  return `Feito há ${workout.daysSinceLastPerformed} dias`;
}

function ActiveWorkout({ session }: { session: WorkoutSessionDto }) {
  const started = session.exercises.filter(({ sets }) =>
    sets.some((set) => set.completed),
  ).length;

  return (
    <section
      className="relative isolate flex min-h-[400px] flex-col justify-end overflow-hidden rounded-hero bg-plate p-6 pt-44 text-plate-ink sm:p-8 lg:h-full lg:min-h-[420px]"
      data-plate={workoutPlate({
        name: session.templateName,
        focus: session.focus,
      })}
    >
      <Plate
        className="absolute! -top-24 -right-28 -z-10 w-[330px] sm:-top-20 sm:-right-16 sm:w-[400px] lg:w-[440px]"
        engraving={plateEngraving(session.templateName)}
        roll
      />
      <p className="font-semibold opacity-80">Treino em andamento</p>
      <h2 className="type-display mt-1 max-w-[11ch] break-words">
        {session.templateName}
      </h2>
      <div className="mt-7 flex flex-wrap items-end justify-between gap-x-8 gap-y-6">
        <div className="flex gap-7">
          <Figure
            label={`de ${session.exercises.length} exercícios`}
            value={started}
          />
          <Figure
            label="séries válidas"
            value={session.summary.validSetCount}
          />
        </div>
        <Link
          className={buttonClass({
            className: "w-full sm:w-auto",
            size: "lg",
            variant: "onPlate",
          })}
          href="/training"
        >
          <Play className="fill-current" strokeWidth={0} />
          Retomar treino
        </Link>
      </div>
    </section>
  );
}

function TodayWorkout({ workout }: { workout: DashboardWorkoutDto | null }) {
  if (!workout) {
    return (
      <EmptyState
        action={
          <Link className={buttonClass({ size: "lg" })} href="/workouts/new">
            <Plus strokeWidth={2} />
            Criar treino
          </Link>
        }
        className="flex h-full flex-col justify-center"
        title="Monte seu primeiro treino"
      >
        Escolha os exercícios, as séries e o descanso. Depois é só abrir e
        registrar.
      </EmptyState>
    );
  }

  return (
    <section
      className="relative isolate flex min-h-[400px] flex-col justify-end overflow-hidden rounded-hero bg-plate p-6 pt-44 text-plate-ink sm:p-8 lg:h-full lg:min-h-[420px]"
      data-plate={workoutPlate(workout)}
    >
      <Plate
        className="absolute! -top-24 -right-28 -z-10 w-[330px] sm:-top-20 sm:-right-16 sm:w-[400px] lg:w-[440px]"
        engraving={plateEngraving(workout.name)}
        roll
      />
      <p className="font-semibold opacity-80">{lastPerformedText(workout)}</p>
      <h2 className="type-display mt-1 max-w-[11ch] break-words">
        {workout.name}
      </h2>
      <p className="mt-2 max-w-[32ch] text-[17px] font-medium opacity-80">
        {workout.focus}
      </p>

      <div className="mt-7 flex flex-wrap items-end justify-between gap-x-8 gap-y-6">
        <div className="flex gap-7">
          <Figure
            label={pluralize(workout.exerciseCount, "exercício", "exercícios")}
            value={workout.exerciseCount}
          />
          <Figure
            label="estimados"
            unit="min"
            value={workout.estimatedDurationMinutes}
          />
          {workout.lastValidSetCount > 0 ? (
            <Figure label="séries na última" value={workout.lastValidSetCount} />
          ) : null}
        </div>
        <div className="flex w-full items-start gap-2 sm:w-auto">
          <StartWorkoutButton
            className={buttonClass({
              className: "w-full",
              size: "lg",
              variant: "onPlate",
            })}
            templateId={workout.templateId}
          >
            <Play className="fill-current" strokeWidth={0} />
            Iniciar treino
          </StartWorkoutButton>
          <Link
            aria-label={`Ver ${workout.name}`}
            className="grid size-14 shrink-0 place-items-center rounded-full bg-plate-ink/15 transition hover:bg-plate-ink/25 active:scale-95"
            href={`/workouts/${workout.templateId}`}
          >
            <ArrowRight className="size-5" />
          </Link>
        </div>
      </div>
    </section>
  );
}

function WeekCard({
  now,
  sessions,
  stats,
  summary,
}: {
  now: Date;
  sessions: ListWorkoutSessionsResponseDto["sessions"];
  stats: StatsOverviewResponseDto;
  summary: DashboardWeekSummaryDto;
}) {
  const sessionByDay = new Map(
    sessions.map((session) => [dayKey(session.completedAt), session]),
  );

  return (
    <Card className="flex h-full flex-col p-6">
      <div className="flex items-start justify-between gap-4">
        <h2 className="type-heading">Esta semana</h2>
        <Link
          aria-label="Ver estatísticas"
          className={iconButtonClass("-mt-2 -mr-2")}
          href="/stats"
        >
          <ChartColumn strokeWidth={1.75} />
        </Link>
      </div>

      <ol className="mt-4 grid grid-cols-7 gap-1.5">
        {weekDays(now).map((day) => {
          const session = sessionByDay.get(day.key);

          return (
            <li
              className="flex flex-col items-center gap-2 text-xs font-medium text-chalk-3"
              key={day.key}
            >
              <span className={cn(day.isToday && "font-bold text-chalk")}>
                {day.weekday}
              </span>
              {session ? (
                <Link
                  aria-label={`${session.templateName}, ${session.dateLabel}`}
                  className="w-full max-w-11 rounded-full"
                  href={`/history/${session.id}`}
                >
                  <PlateChip
                    className="aspect-square size-auto text-[13px]"
                    color={workoutPlate({
                      name: session.templateName,
                      focus: session.focus,
                    })}
                    name={session.templateName}
                  />
                </Link>
              ) : (
                <span
                  className={cn(
                    "grid aspect-square w-full max-w-11 place-items-center rounded-full text-[13px] font-semibold tabular-nums",
                    day.isToday
                      ? "text-chalk ring-2 ring-chalk ring-inset"
                      : "bg-surface-2",
                  )}
                >
                  {day.day}
                </span>
              )}
            </li>
          );
        })}
      </ol>

      <div className="mt-6 flex flex-1 items-end justify-between gap-5">
        <div className="grid gap-6">
          <Figure
            label={`de ${summary.targetWorkoutDays} treinos`}
            value={summary.workoutsCompleted}
          />
          <Figure
            label={pluralize(
              summary.validSets,
              "série válida",
              "séries válidas",
            )}
            value={summary.validSets}
          />
        </div>
        <BodyMap
          className="h-[210px] lg:h-[232px]"
          intensityByGroup={toIntensity(
            stats.muscleGroupDistribution.map((group) => ({
              muscleGroup: group.muscleGroup,
              value: group.validSetCount,
            })),
          )}
          label="Músculos treinados nesta semana"
        />
      </div>
    </Card>
  );
}

function RecentWorkout({ workout }: { workout: RecentWorkoutDto }) {
  return (
    <Link
      className="flex items-center gap-4 rounded-card bg-surface p-4 transition-colors hover:bg-surface-2"
      href={`/history/${workout.sessionId}`}
    >
      <PlateChip
        color={workoutPlate({
          name: workout.templateName,
          focus: workout.focus,
        })}
        name={workout.templateName}
      />
      <div className="min-w-0 flex-1">
        <h3 className="truncate text-base font-bold">{workout.templateName}</h3>
        <p className="truncate text-[13px] text-chalk-3">
          {workout.dateLabel}, {workout.validSetCount}{" "}
          {pluralize(workout.validSetCount, "série válida", "séries válidas")}
        </p>
      </div>
      {workout.prCount > 0 ? <PrBadge>{workout.prCount}</PrBadge> : null}
    </Link>
  );
}

export default async function Dashboard() {
  const [dashboard, active, week, stats] = await Promise.all([
    fetchProtectedApi("/api/dashboard", dashboardResponseSchema),
    fetchProtectedApi(
      "/api/workout-sessions/active",
      activeWorkoutSessionResponseSchema,
    ),
    fetchProtectedApi(
      "/api/workout-sessions?period=7d",
      listWorkoutSessionsResponseSchema,
    ),
    fetchProtectedApi(
      "/api/stats/overview?period=week",
      statsOverviewResponseSchema,
    ),
  ]);
  const now = new Date();

  return (
    <AppShell active="dashboard">
      <header className="flex items-center justify-between gap-4">
        <h1 className="type-title">
          {greeting(now)}, {dashboard.greetingName}
        </h1>
        <Link
          aria-label="Abrir perfil"
          className="grid size-12 shrink-0 place-items-center rounded-full bg-surface-2 text-base font-bold lg:hidden"
          href="/profile"
        >
          {dashboard.greetingName.charAt(0).toUpperCase()}
        </Link>
      </header>

      <div className="mt-6 grid grid-cols-1 gap-3 lg:mt-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(340px,1fr)]">
        {active.session ? (
          <ActiveWorkout session={active.session} />
        ) : (
          <TodayWorkout workout={dashboard.todayWorkout} />
        )}
        <WeekCard
          now={now}
          sessions={week.sessions}
          stats={stats}
          summary={dashboard.weekSummary}
        />
      </div>

      <section className="mt-9">
        <SectionHeading
          action={
            <Link className={textLinkClass} href="/history">
              Ver histórico
              <ArrowRight />
            </Link>
          }
        >
          Últimos treinos
        </SectionHeading>
        {dashboard.recentWorkouts.length > 0 ? (
          <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {dashboard.recentWorkouts.map((workout) => (
              <RecentWorkout key={workout.sessionId} workout={workout} />
            ))}
          </div>
        ) : (
          <p className="mt-2 text-chalk-2">
            Os treinos que você finalizar aparecem aqui.
          </p>
        )}
      </section>
    </AppShell>
  );
}
