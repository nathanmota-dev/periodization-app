import { ArrowRight, ChevronLeft, Pencil, Play } from "lucide-react";
import Link from "next/link";

import { AppShell } from "@/app/components/app-shell";
import {
  BodyMap,
  MuscleThumb,
  toIntensity,
} from "@/app/components/body-map";
import { Plate } from "@/app/components/plate";
import {
  buttonClass,
  Card,
  Figure,
  iconButtonClass,
  PrBadge,
  SectionHeading,
  textLinkClass,
} from "@/app/components/ui";
import { fetchProtectedApi } from "@/app/internal-api";
import { plateEngraving, workoutPlate } from "@/app/plates";
import { formatCompactVolumeKg } from "@/app/workout-ui";
import { workoutTemplateDetailResponseSchema } from "@/lib/workouts/dtos";

import { StartWorkoutButton } from "../start-workout-button";
import { TemplateDetailActions } from "../template-detail-actions";

type WorkoutTemplateDetailPageProps = {
  params: Promise<{
    templateId: string;
  }>;
};

function formatRest(seconds: number) {
  if (seconds < 60) {
    return `${seconds} s`;
  }

  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;

  return rest ? `${minutes} min ${rest} s` : `${minutes} min`;
}

export default async function WorkoutTemplateDetailPage({
  params,
}: WorkoutTemplateDetailPageProps) {
  const { templateId } = await params;
  const data = await fetchProtectedApi(
    `/api/workout-templates/${templateId}`,
    workoutTemplateDetailResponseSchema,
    { notFoundOn404: true },
  );
  const { template, lastSession } = data;
  const plannedSets = template.exercises.reduce(
    (total, exercise) => total + exercise.plannedSets,
    0,
  );

  return (
    <AppShell active="workouts">
      <div data-plate={workoutPlate(template)}>
        <header className="flex items-center justify-between gap-3">
          <Link
            aria-label="Voltar para treinos"
            className={iconButtonClass()}
            href="/workouts"
          >
            <ChevronLeft strokeWidth={1.75} />
          </Link>
          <div className="flex items-start gap-2">
            <Link
              className={buttonClass({ variant: "secondary" })}
              href={`/workouts/${template.id}/edit`}
            >
              <Pencil strokeWidth={1.75} />
              Editar
            </Link>
            <TemplateDetailActions
              templateId={template.id}
              templateName={template.name}
            />
          </div>
        </header>

        <section className="relative isolate mt-5 flex min-h-[400px] flex-col justify-end overflow-hidden rounded-hero bg-plate p-6 pt-44 text-plate-ink sm:p-8">
          <Plate
            className="absolute! -top-28 -right-28 -z-10 w-[300px] sm:-top-28 sm:-right-10 sm:w-[420px]"
            engraving={plateEngraving(template.name)}
            roll
          />
          <h1 className="type-display max-w-[12ch] break-words">
            {template.name}
          </h1>
          <p className="mt-2 max-w-[36ch] text-[17px] font-medium opacity-80">
            {template.focus}
          </p>
          <div className="mt-7 flex flex-wrap items-end justify-between gap-x-8 gap-y-6">
            <div className="flex gap-7">
              <Figure label="séries planejadas" value={plannedSets} />
              <Figure
                label="estimados"
                unit="min"
                value={template.estimatedDurationMinutes}
              />
            </div>
            <StartWorkoutButton
              className={buttonClass({
                className: "w-full",
                size: "lg",
                variant: "onPlate",
              })}
              containerClassName="w-full sm:w-auto"
              templateId={template.id}
            >
              <Play className="fill-current" strokeWidth={0} />
              Iniciar treino
            </StartWorkoutButton>
          </div>
        </section>

        <div className="mt-8 grid grid-cols-1 items-start gap-x-3 gap-y-8 lg:grid-cols-[minmax(0,1fr)_340px]">
          <section>
            <SectionHeading
              action={
                <span className="text-sm font-semibold text-chalk-3">
                  {template.exerciseCount}
                </span>
              }
            >
              Exercícios
            </SectionHeading>
            <Card className="mt-3 px-4 sm:px-5">
              <ol className="divide-y divide-line">
                {template.exercises.map((exercise) => (
                  <li key={exercise.id}>
                    <Link
                      className="group flex items-center gap-4 py-4"
                      href={`/progress/${exercise.exerciseId}`}
                    >
                      <MuscleThumb muscleGroup={exercise.muscleGroup} />
                      <div className="min-w-0 flex-1">
                        <h3 className="leading-snug font-bold group-hover:underline">
                          {exercise.exerciseName}
                        </h3>
                        <p className="mt-0.5 text-[13px] text-chalk-3">
                          {formatRest(exercise.restSeconds)} de descanso
                        </p>
                        {exercise.note ? (
                          <p className="mt-1.5 text-sm leading-snug text-chalk-2">
                            {exercise.note}
                          </p>
                        ) : null}
                      </div>
                      <p className="type-figure shrink-0 text-right text-xl whitespace-nowrap">
                        {exercise.plannedSets}
                        <span className="px-0.5 text-chalk-3">×</span>
                        {exercise.targetRepRange.min ===
                        exercise.targetRepRange.max
                          ? exercise.targetRepRange.min
                          : `${exercise.targetRepRange.min}–${exercise.targetRepRange.max}`}
                      </p>
                    </Link>
                  </li>
                ))}
              </ol>
            </Card>
          </section>

          <div className="grid gap-3">
            <Card className="p-6">
              <h2 className="type-heading">O que trabalha</h2>
              <BodyMap
                className="mt-4 h-[270px]"
                intensityByGroup={toIntensity(
                  template.exercises.map((exercise) => ({
                    muscleGroup: exercise.muscleGroup,
                    value: exercise.plannedSets,
                  })),
                )}
                label={`Músculos trabalhados em ${template.name}`}
              />
            </Card>

            {lastSession ? (
              <Card className="p-6">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="type-heading">Última vez</h2>
                  {lastSession.prCount > 0 ? (
                    <PrBadge>{lastSession.prCount}</PrBadge>
                  ) : null}
                </div>
                <p className="mt-1 text-sm text-chalk-3">
                  {lastSession.dateLabel}
                </p>
                <div className="mt-5 flex gap-8">
                  <Figure
                    label="séries válidas"
                    value={lastSession.validSetCount}
                  />
                  <Figure
                    label="de volume"
                    value={formatCompactVolumeKg(lastSession.volumeKg)}
                  />
                </div>
                <Link
                  className={`${textLinkClass} mt-4`}
                  href={`/history/${lastSession.sessionId}`}
                >
                  Ver sessão
                  <ArrowRight />
                </Link>
              </Card>
            ) : null}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
