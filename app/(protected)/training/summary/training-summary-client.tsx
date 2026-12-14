"use client";

import { Check } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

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
  PrBadge,
} from "@/app/components/ui";
import { plateEngraving, workoutPlate } from "@/app/plates";
import {
  buildExerciseSummary,
  countValidSets,
  formatCompactVolumeKg,
  formatPrType,
  formatPrValue,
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

  const muscleByExercise = new Map(
    session.exercises.map((exercise) => [exercise.id, exercise.muscleGroup]),
  );
  const prs = finishData?.prs ?? [];
  const { prCount, totalSets, validSetCount, volumeKg } = session.summary;

  return (
    <div
      data-plate={workoutPlate({
        name: session.templateName,
        focus: session.focus,
      })}
    >
      <section className="relative isolate flex min-h-[440px] flex-col justify-end overflow-hidden rounded-hero bg-plate p-6 pt-44 text-plate-ink sm:p-8">
        <Plate
          className="absolute! -top-28 -right-28 -z-10 w-[300px] sm:-right-10 sm:w-[420px]"
          engraving={plateEngraving(session.templateName)}
          roll
        />
        <span className="grid size-14 place-items-center rounded-full bg-plate-ink text-plate">
          <Check aria-hidden="true" className="size-7" strokeWidth={3} />
        </span>
        <h1 className="type-display mt-5 max-w-[10ch]">Treino finalizado</h1>
        <p className="mt-2 text-[17px] font-medium opacity-80">
          {session.templateName}
        </p>
        <div className="mt-7 flex flex-wrap gap-x-8 gap-y-5">
          <Figure
            label="de duração"
            unit="min"
            value={Math.max(0, Math.round((session.durationSeconds ?? 0) / 60))}
          />
          <Figure
            label={`de ${totalSets} válidas`}
            value={validSetCount}
          />
          <Figure label="de volume" value={formatCompactVolumeKg(volumeKg)} />
        </div>
      </section>

      <div className="mt-3 grid grid-cols-1 items-start gap-3 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="grid gap-3">
          {prCount > 0 ? (
            <Card className="p-6">
              <h2 className="type-heading">
                {prCount === 1 ? "1 recorde novo" : `${prCount} recordes novos`}
              </h2>
              {prs.length > 0 ? (
                <ul className="mt-3 divide-y divide-line">
                  {prs.map((pr) => (
                    <li
                      className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-4 last:pb-0"
                      key={pr.id}
                    >
                      <div className="min-w-0">
                        <p className="font-bold">{pr.exerciseName}</p>
                        <p className="type-figure mt-1.5 text-xl">
                          {formatPrValue(pr)}
                        </p>
                      </div>
                      <PrBadge>{formatPrType(pr)}</PrBadge>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-chalk-2">
                  Abra a progressão de cada exercício para ver os valores.
                </p>
              )}
            </Card>
          ) : null}

          <Card className="px-4 sm:px-5">
            <ul className="divide-y divide-line">
              {summaryByExercise.map((exercise) => (
                <li
                  className="flex items-center gap-4 py-4"
                  key={exercise.sessionExerciseId}
                >
                  <MuscleThumb
                    muscleGroup={muscleByExercise.get(
                      exercise.sessionExerciseId,
                    )}
                  />
                  <div className="min-w-0 flex-1">
                    <h3 className="leading-snug font-bold">
                      {exercise.exerciseName}
                    </h3>
                    <p className="mt-0.5 text-[13px] text-chalk-3">
                      {exercise.totalSets === 0
                        ? "Sem séries"
                        : `${exercise.validSetCount} ${
                            exercise.validSetCount === 1 ? "válida" : "válidas"
                          } de ${exercise.totalSets}`}
                    </p>
                  </div>
                  {exercise.prCount > 0 ? (
                    <PrBadge>{exercise.prCount}</PrBadge>
                  ) : null}
                </li>
              ))}
            </ul>
          </Card>
        </div>

        <div className="grid gap-3 lg:sticky lg:top-9">
          <Card className="p-6">
            <h2 className="type-heading">O que você trabalhou</h2>
            <BodyMap
              className="mt-4 h-[270px]"
              intensityByGroup={toIntensity(
                session.exercises.map((exercise) => ({
                  muscleGroup: exercise.muscleGroup,
                  value: countValidSets(exercise.sets),
                })),
              )}
              label="Músculos trabalhados nesta sessão"
            />
          </Card>
          <div className="grid grid-cols-2 gap-2">
            <Link
              className={buttonClass({ size: "lg", variant: "secondary" })}
              href={`/history/${session.id}`}
            >
              Ver sessão
            </Link>
            <Link className={buttonClass({ size: "lg" })} href="/dashboard">
              Ir ao início
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
