import { Check, ChevronLeft, TrendingUp } from "lucide-react";
import Link from "next/link";

import { AppShell } from "@/app/components/app-shell";
import {
  BodyMap,
  MuscleThumb,
  toIntensity,
} from "@/app/components/body-map";
import { Plate } from "@/app/components/plate";
import { SetTypeBadge } from "@/app/components/set-type";
import {
  Card,
  cn,
  Figure,
  iconButtonClass,
  PrBadge,
} from "@/app/components/ui";
import { fetchProtectedApi } from "@/app/internal-api";
import { plateEngraving, workoutPlate } from "@/app/plates";
import {
  countValidSets,
  formatCompactVolumeKg,
  formatSessionDateTime,
  setTypeUi,
  validVolumeKg,
} from "@/app/workout-ui";
import {
  workoutSessionResponseSchema,
  type SessionExerciseDto,
} from "@/lib/workouts/dtos";

type SessionDetailPageProps = {
  params: Promise<{
    sessionId: string;
  }>;
};

function ExerciseCard({ exercise }: { exercise: SessionExerciseDto }) {
  const validSets = countValidSets(exercise.sets);

  return (
    <Card className="p-4 sm:p-5">
      <div className="flex items-center gap-4">
        <MuscleThumb muscleGroup={exercise.muscleGroup} />
        <div className="min-w-0 flex-1">
          <h3 className="leading-snug font-bold">{exercise.exerciseName}</h3>
          <p className="mt-0.5 text-[13px] text-chalk-3">
            {validSets} {validSets === 1 ? "série válida" : "séries válidas"},{" "}
            {formatCompactVolumeKg(validVolumeKg(exercise.sets))}
          </p>
        </div>
        {exercise.exerciseId ? (
          <Link
            aria-label={`Ver progressão de ${exercise.exerciseName}`}
            className={iconButtonClass()}
            href={`/progress/${exercise.exerciseId}`}
          >
            <TrendingUp strokeWidth={1.75} />
          </Link>
        ) : null}
      </div>

      {exercise.sets.length > 0 ? (
        <table className="mt-3 w-full text-left">
          <thead className="sr-only">
            <tr>
              <th>Tipo</th>
              <th>Carga</th>
              <th>Repetições</th>
              <th>Concluída</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {exercise.sets.map((set) => (
              <tr
                className={cn("h-14", !set.completed && "text-chalk-3")}
                key={set.id}
              >
                <td className="w-12">
                  <SetTypeBadge type={set.type} />
                </td>
                <td className="text-sm font-medium text-chalk-2">
                  <span aria-hidden="true">{setTypeUi[set.type].label}</span>
                </td>
                <td className="type-figure text-right text-lg whitespace-nowrap tabular-nums">
                  {set.loadKg.toLocaleString("pt-BR")}
                  <span className="ml-1 text-xs font-semibold tracking-normal text-chalk-3">
                    kg
                  </span>
                  <span className="px-1.5 text-chalk-3">×</span>
                  {set.reps}
                </td>
                <td className="w-9 text-right">
                  {set.completed ? (
                    <Check
                      aria-label="Concluída"
                      className="ml-auto size-[18px] text-plate-bright"
                      strokeWidth={2.5}
                    />
                  ) : (
                    <span className="text-chalk-3">
                      <span aria-hidden="true">–</span>
                      <span className="sr-only">Não concluída</span>
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="mt-4 text-sm text-chalk-3">Nenhuma série registrada.</p>
      )}

      {exercise.log ? (
        <p className="mt-3 rounded-tile bg-surface-2 px-4 py-3 text-sm leading-relaxed text-chalk-2">
          {exercise.log}
        </p>
      ) : null}
    </Card>
  );
}

export default async function SessionDetailPage({
  params,
}: SessionDetailPageProps) {
  const { sessionId } = await params;
  const data = await fetchProtectedApi(
    `/api/workout-sessions/${sessionId}`,
    workoutSessionResponseSchema,
    { notFoundOn404: true },
  );
  const { session } = data;

  return (
    <AppShell active="history">
      <div
        data-plate={workoutPlate({
          name: session.templateName,
          focus: session.focus,
        })}
      >
        <Link
          aria-label="Voltar para o histórico"
          className={iconButtonClass()}
          href="/history"
        >
          <ChevronLeft strokeWidth={1.75} />
        </Link>

        <section className="relative isolate mt-5 overflow-hidden rounded-hero bg-surface p-6 sm:p-8">
          <Plate
            className="absolute! -top-16 -right-16 -z-10 w-[184px] sm:top-1/2 sm:-right-12 sm:w-[320px] sm:-translate-y-1/2"
            engraving={plateEngraving(session.templateName)}
          />
          <p className="max-w-[60%] font-semibold text-chalk-2">
            {formatSessionDateTime(session.finishedAt ?? session.startedAt)}
          </p>
          <h1 className="type-display mt-1 max-w-[10ch] break-words">
            {session.templateName}
          </h1>
          {session.summary.prCount > 0 ? (
            <div className="mt-4 flex">
              <PrBadge>
                {session.summary.prCount}{" "}
                {session.summary.prCount === 1 ? "recorde" : "recordes"}
              </PrBadge>
            </div>
          ) : null}
          <div className="mt-9 flex flex-wrap gap-x-9 gap-y-5">
            <Figure
              label="de duração"
              unit="min"
              value={Math.max(
                0,
                Math.round((session.durationSeconds ?? 0) / 60),
              )}
            />
            <Figure
              label="séries válidas"
              value={session.summary.validSetCount}
            />
            <Figure
              label="de volume"
              value={formatCompactVolumeKg(session.summary.volumeKg)}
            />
          </div>
        </section>

        <div className="mt-3 grid grid-cols-1 items-start gap-3 lg:grid-cols-[minmax(0,1fr)_340px]">
          <section aria-label="Exercícios" className="grid gap-3">
            {session.exercises.map((exercise) => (
              <ExerciseCard exercise={exercise} key={exercise.id} />
            ))}
          </section>
          <Card className="p-6 lg:sticky lg:top-9">
            <h2 className="type-heading">Músculos trabalhados</h2>
            <BodyMap
              className="mt-4 h-[270px]"
              intensityByGroup={toIntensity(
                session.exercises.map((exercise) => ({
                  muscleGroup: exercise.muscleGroup,
                  value: countValidSets(exercise.sets),
                })),
              )}
              label={`Músculos trabalhados em ${session.templateName}`}
            />
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
