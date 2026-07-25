import Link from "next/link";

import { AppIcon, MobileShell, SurfaceCard, cn } from "@/app/components/mobile-ui";
import { fetchProtectedApi } from "@/app/internal-api";
import {
  countValidSets,
  formatCompactVolumeKg,
  formatSessionDateTime,
  setTypeUi,
} from "@/app/workout-ui";
import { workoutSessionResponseSchema } from "@/lib/workouts/dtos";

type SessionDetailPageProps = {
  params: Promise<{
    sessionId: string;
  }>;
};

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
    <MobileShell activeNav="history">
      <div className="px-4 pb-28 pt-5 lg:mx-auto lg:max-w-[1180px] lg:px-10 lg:pb-12 lg:pt-10">
        <header className="flex items-center gap-3">
          <Link
            className="grid h-9 w-9 place-items-center rounded-full bg-[#26272d] text-[#aeb6c7]"
            href="/history"
          >
            <AppIcon className="h-5 w-5" name="back" />
          </Link>
          <div>
            <h1 className="text-[24px] font-black uppercase leading-7 tracking-[-0.06em]">
              {session.templateName}
            </h1>
            <p className="text-xs font-black uppercase tracking-wide text-[#aeb6c7]">
              {formatSessionDateTime(session.finishedAt ?? session.startedAt)} •{" "}
              {Math.max(0, Math.round((session.durationSeconds ?? 0) / 60))} min
              • {session.summary.validSetCount} series validas
            </p>
          </div>
        </header>

        <section className="mt-5 grid grid-cols-3 gap-2">
          {[
            [String(session.summary.validSetCount), "Series validas"],
            [String(session.summary.prCount), "PRs"],
            [String(session.exercises.length), "Exercicios"],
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

        <section className="mt-6 space-y-4 lg:grid lg:grid-cols-2 lg:items-start lg:gap-4 lg:space-y-0">
          {session.exercises.map((exercise) => (
            <SurfaceCard className="overflow-hidden bg-[#08090c]" key={exercise.id}>
              <div className="flex items-center justify-between border-b border-[#24262d] px-4 py-3">
                <div>
                  <h2 className="text-[17px] font-black">{exercise.exerciseName}</h2>
                  <p className="mt-1 text-[12px] text-[#aeb6c7]">
                    {countValidSets(exercise.sets)} series validas •{" "}
                    {formatCompactVolumeKg(
                      exercise.sets
                        .filter((set) => set.completed && set.countsForVolume)
                        .reduce((total, set) => total + set.loadKg * set.reps, 0),
                    )}
                  </p>
                </div>
                {exercise.exerciseId ? (
                  <Link
                    className="rounded bg-[#3268df] px-3 py-2 text-xs font-black uppercase text-[#071018]"
                    href={`/progress/${exercise.exerciseId}`}
                  >
                    Progresso
                  </Link>
                ) : (
                  <AppIcon className="h-5 w-5 text-[#aeb6c7]" name="dumbbell" />
                )}
              </div>

              {exercise.log ? (
                <div className="border-b border-[#24262d] bg-[#10131a] px-4 py-3">
                  <p className="text-[11px] font-black uppercase tracking-wide text-[#7f9bd2]">
                    Log do exercicio
                  </p>
                  <p className="mt-1 text-[13px] leading-5 text-[#d9deea]">
                    {exercise.log}
                  </p>
                </div>
              ) : null}

              <div className="grid grid-cols-[48px_1fr_1fr_44px] px-4 py-2 text-center text-[11px] font-black uppercase tracking-wide text-[#aeb6c7]">
                <span>Tipo</span>
                <span>Carga</span>
                <span>Reps</span>
                <span>OK</span>
              </div>

              {exercise.sets.map((set) => (
                <div
                  className="grid grid-cols-[48px_1fr_1fr_44px] items-center border-t border-[#1f2128] px-4 py-3 text-center"
                  key={set.id}
                >
                  <div className="flex justify-center">
                    <span
                      className={cn(
                        "grid h-6 min-w-6 place-items-center rounded px-1 text-[11px] font-black",
                        setTypeUi[set.type].badgeClassName,
                      )}
                    >
                      {setTypeUi[set.type].shortLabel}
                    </span>
                  </div>
                  <span className="font-mono text-[15px] font-black">
                    {set.loadKg} kg
                  </span>
                  <span className="font-mono text-[15px] font-black">
                    {set.reps}
                  </span>
                  <div
                    className={cn(
                      "grid h-7 w-7 place-items-center rounded",
                      set.completed
                        ? "bg-[#35bd91] text-[#071018]"
                        : "bg-[#2f3036] text-[#aeb6c7]",
                    )}
                  >
                    {set.completed ? (
                      <AppIcon className="h-4 w-4" name="check" strokeWidth={3} />
                    ) : (
                      <span className="text-xs font-black">-</span>
                    )}
                  </div>
                </div>
              ))}
            </SurfaceCard>
          ))}
        </section>
      </div>
    </MobileShell>
  );
}
