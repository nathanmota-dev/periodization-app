"use client";

import { useState } from "react";
import Link from "next/link";

import { AppIcon, MiniLabel, SurfaceCard } from "@/app/components/mobile-ui";
import {
  buildExerciseSummary,
  formatPrType,
  formatPrValue,
  formatSessionDateTime,
} from "@/app/workout-ui";

import { loadFinishedWorkoutSummary } from "../training-summary-storage";

import type {
  FinishWorkoutSessionResponseDto,
  WorkoutSessionDto,
} from "@/lib/workouts/dtos";

type TrainingSummaryClientProps = {
  session: WorkoutSessionDto;
};

export function TrainingSummaryClient({
  session,
}: TrainingSummaryClientProps) {
  const [finishData] = useState<FinishWorkoutSessionResponseDto | null>(() =>
    loadFinishedWorkoutSummary(session.id),
  );
  const summaryByExercise =
    finishData?.summaryByExercise ??
    session.exercises.map((exercise) => buildExerciseSummary(exercise, 0));

  return (
    <div className="px-4 pb-28 pt-7 lg:mx-auto lg:max-w-[1180px] lg:px-10 lg:pb-12 lg:pt-10">
      <header className="text-center">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[#35bd91] text-[#071018] shadow-[0_0_34px_rgba(49,196,141,0.3)]">
          <AppIcon className="h-7 w-7" name="check" strokeWidth={3} />
        </div>
        <h1 className="mt-4 text-[30px] font-black leading-8 tracking-[-0.07em]">
          Treino finalizado
        </h1>
        <p className="mt-2 text-[15px] text-[#aeb6c7]">
          {session.templateName} •{" "}
          {formatSessionDateTime(session.finishedAt ?? session.startedAt)}
        </p>
      </header>

      <section className="mt-6 grid grid-cols-3 gap-2">
        {[
          [String(session.summary.validSetCount), "Series validas"],
          [
            String(
              Math.max(0, Math.round((session.durationSeconds ?? 0) / 60)),
            ),
            "Min",
          ],
          [String(session.summary.totalSets), "Series"],
        ].map(([value, label]) => (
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

      <SurfaceCard className="mt-5 border-l-[3px] border-l-[#c77dff] bg-[#0d0812] px-4 py-4">
        <MiniLabel className="text-[#c77dff]">Recordes</MiniLabel>
        <h2 className="mt-2 text-[20px] font-black">
          {session.summary.prCount} novos PRs
        </h2>
        <div className="mt-3 space-y-2">
          {finishData?.prs.length ? (
            finishData.prs.map((pr) => (
              <div
                className="rounded-lg border border-[#412251] bg-[#170d20] px-3 py-3"
                key={pr.id}
              >
                <p className="text-sm font-black">{pr.exerciseName}</p>
                <p className="mt-1 text-xs font-black uppercase text-[#d782ff]">
                  {formatPrType(pr)}
                </p>
                <p className="mt-1 text-sm text-[#d9c6ea]">
                  {formatPrValue(pr)}
                </p>
              </div>
            ))
          ) : (
            <p className="text-sm text-[#aeb6c7]">
              Os detalhes dos PRs aparecem aqui quando a finalizacao parte da
              tela de treino.
            </p>
          )}
        </div>
      </SurfaceCard>

      <section className="mt-6 lg:mt-8">
        <h2 className="text-[20px] font-black leading-6 tracking-[-0.04em]">
          Resumo por exercicio
        </h2>

        <div className="mt-4 space-y-3 lg:grid lg:grid-cols-2 lg:gap-3 lg:space-y-0">
          {summaryByExercise.map((exercise) => (
            <SurfaceCard
              className="flex items-center justify-between px-4 py-3"
              key={exercise.sessionExerciseId}
            >
              <div>
                <h3 className="text-[16px] font-black">
                  {exercise.exerciseName}
                </h3>
                <p className="mt-1 text-[12px] text-[#aeb6c7]">
                  {exercise.totalSets} series feitas
                </p>
              </div>
              <div className="text-right">
                {exercise.prCount > 0 ? (
                  <span className="rounded bg-[#35124c] px-2 py-0.5 text-[10px] font-black text-[#c77dff]">
                    {exercise.prCount} PR
                  </span>
                ) : null}
                <p className="mt-1 font-mono text-[14px] font-black">
                  {exercise.validSetCount} validas
                </p>
              </div>
            </SurfaceCard>
          ))}
        </div>
      </section>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <Link
          className="flex h-12 items-center justify-center rounded border border-[#30323a] bg-[#111216] text-sm font-black uppercase text-white"
          href={`/history/${session.id}`}
        >
          Ver sessao
        </Link>
        <Link
          className="flex h-12 items-center justify-center rounded bg-[#3268df] text-sm font-black uppercase text-[#071018]"
          href="/dashboard"
        >
          Inicio
        </Link>
      </div>
    </div>
  );
}
