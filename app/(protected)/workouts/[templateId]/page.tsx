import Link from "next/link";

import { fetchProtectedApi } from "@/app/internal-api";
import {
  AppIcon,
  MiniLabel,
  MobileShell,
  SurfaceCard,
} from "@/app/components/mobile-ui";
import { formatCompactVolumeKg } from "@/app/workout-ui";
import { workoutTemplateDetailResponseSchema } from "@/lib/workouts/dtos";

import { StartWorkoutButton } from "../start-workout-button";
import { TemplateDetailActions } from "../template-detail-actions";

type WorkoutTemplateDetailPageProps = {
  params: Promise<{
    templateId: string;
  }>;
};

function summaryValue(value?: string) {
  return value ?? "Sem hist.";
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

  return (
    <MobileShell activeNav="workouts">
      <div className="px-4 pb-44 pt-5 lg:mx-auto lg:max-w-[1180px] lg:px-10 lg:pb-36 lg:pt-10">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              className="grid h-9 w-9 place-items-center rounded-full bg-[#26272d] text-[#aeb6c7]"
              href="/workouts"
            >
              <AppIcon className="h-5 w-5" name="back" />
            </Link>
            <div>
              <h1 className="text-[24px] font-black uppercase leading-7 tracking-[-0.06em]">
                {template.name}
              </h1>
              <p className="text-xs font-black uppercase tracking-wide text-[#aeb6c7]">
                {template.focus}
              </p>
            </div>
          </div>

          <Link
            className="rounded bg-[#24262d] px-3 py-2 text-xs font-black uppercase text-[#b8bfce]"
            href={`/workouts/${template.id}/edit`}
          >
            Editar
          </Link>
        </header>

        <section className="mt-5 grid grid-cols-3 gap-2">
          {[
            [String(template.exerciseCount), "Exercicios"],
            [String(template.estimatedDurationMinutes), "Min est."],
            [
              summaryValue(
                template.lastVolumeKg !== undefined
                  ? formatCompactVolumeKg(template.lastVolumeKg)
                  : undefined,
              ),
              "Ult. vol.",
            ],
          ].map(([value, label]) => (
            <SurfaceCard className="px-3 py-4 text-center" key={label}>
              <p className="text-[26px] font-black leading-none tracking-[-0.05em]">
                {value}
              </p>
              <p className="mt-2 text-[11px] font-black uppercase text-[#aeb6c7]">
                {label}
              </p>
            </SurfaceCard>
          ))}
        </section>

        {lastSession ? (
          <SurfaceCard className="mt-5 border-l-[3px] border-l-[#2f7bff] bg-[#08090c] px-4 py-4">
            <MiniLabel className="text-[#2f7bff]">Ultima execucao</MiniLabel>
            <div className="mt-2 flex items-end justify-between gap-4">
              <div>
                <p className="text-[20px] font-black">{lastSession.dateLabel}</p>
                <p className="mt-1 text-sm text-[#aeb6c7]">
                  {lastSession.validSetCount} series validas • {lastSession.prCount}{" "}
                  PRs
                </p>
              </div>
              <p className="font-mono text-[15px] font-black">
                {formatCompactVolumeKg(lastSession.volumeKg)}
              </p>
            </div>
            <Link
              className="mt-4 inline-flex items-center gap-2 text-sm font-black text-[#2f7bff]"
              href={`/history/${lastSession.sessionId}`}
            >
              Ver sessao
              <AppIcon className="h-4 w-4" name="arrowRight" />
            </Link>
          </SurfaceCard>
        ) : null}

        <TemplateDetailActions templateId={template.id} />

        <section className="mt-6">
          <h2 className="text-[20px] font-black leading-6 tracking-[-0.04em]">
            Exercicios planejados
          </h2>

          <div className="mt-4 space-y-3 lg:grid lg:grid-cols-2 lg:gap-4 lg:space-y-0">
            {template.exercises.map((exercise, index) => (
              <SurfaceCard className="px-3 py-3" key={exercise.id}>
                <div className="flex items-start gap-3">
                  <div className="grid h-9 w-9 shrink-0 place-items-center rounded bg-[#24262d] text-sm font-black text-[#aeb6c7]">
                    {index + 1}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-[16px] font-black">
                      {exercise.exerciseName}
                    </h3>
                    <p className="mt-1 text-[12px] text-[#aeb6c7]">
                      {exercise.plannedSets} series •{" "}
                      {exercise.targetRepRange.min}-{exercise.targetRepRange.max} reps
                      • {exercise.restSeconds}s descanso
                    </p>
                    {exercise.note ? (
                      <span className="mt-2 inline-flex rounded bg-[#272930] px-2 py-1 text-[10px] font-black uppercase text-[#b8bfce]">
                        {exercise.note}
                      </span>
                    ) : null}
                  </div>
                </div>
              </SurfaceCard>
            ))}
          </div>
        </section>
      </div>

      <div className="desktop-action-bar fixed bottom-[74px] left-1/2 z-40 w-full max-w-[390px] -translate-x-1/2 bg-[#07080b] px-4 pb-2 pt-3 shadow-[0_-24px_42px_rgba(47,123,255,0.14)] lg:sticky lg:bottom-0 lg:left-auto lg:mx-auto lg:max-w-[1180px] lg:translate-x-0 lg:bg-[#07080b] lg:px-10 lg:pb-5 lg:pt-4">
        <StartWorkoutButton
          className="flex h-[53px] w-full items-center justify-center gap-3 rounded bg-[#3268df] text-[15px] font-black uppercase text-[#071018] disabled:opacity-60"
          templateId={template.id}
        >
          <AppIcon className="h-5 w-5" name="play" />
          Iniciar {template.name}
        </StartWorkoutButton>
      </div>
    </MobileShell>
  );
}
