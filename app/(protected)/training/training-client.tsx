"use client";

import { useEffect, useMemo, useState, useTransition, type ChangeEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { parseApiResponse, type ParsedApiError } from "@/app/client-api";
import { AppIcon, MiniLabel, SurfaceCard, cn } from "@/app/components/mobile-ui";
import {
  countValidSets,
  formatCompactVolumeKg,
  formatDurationClock,
  formatPreviousPerformance,
  setTypeUi,
  workoutSetTypeOptions,
  type WorkoutSetType,
} from "@/app/workout-ui";

import { storeFinishedWorkoutSummary } from "./training-summary-storage";

import type {
  FinishWorkoutSessionResponseDto,
  RepeatWorkoutSetResponseDto,
  SessionExerciseDto,
  WorkoutSessionDto,
  WorkoutSessionResponseDto,
  WorkoutSetDto,
  WorkoutSetResponseDto,
} from "@/lib/workouts/dtos";

type TrainingClientProps = {
  initialSession: WorkoutSessionDto;
};

type EditableSetRowProps = {
  isPending: boolean;
  isSelected: boolean;
  onPatch: (
    setId: string,
    payload: Partial<Pick<WorkoutSetDto, "type" | "loadKg" | "reps" | "completed">>,
  ) => void;
  onSelect: () => void;
  set: WorkoutSetDto;
};

function normalizeNumberInput(value: string) {
  return value.replace(",", ".");
}

function getCurrentExercise(session: WorkoutSessionDto) {
  return (
    session.exercises.find(
      (exercise) => exercise.order === session.currentExerciseOrder,
    ) ?? session.exercises[0] ?? null
  );
}

function buildExerciseDraftState(exercise: SessionExerciseDto | null) {
  const referenceSet = exercise?.sets.at(-1);

  return {
    selectedSetId: referenceSet?.id ?? null,
    draftType:
      referenceSet?.type ?? exercise?.previousPerformance?.setType ?? "normal",
    draftLoadKg: referenceSet
      ? String(referenceSet.loadKg)
      : exercise?.previousPerformance
        ? String(exercise.previousPerformance.loadKg)
        : "",
    draftReps: referenceSet
      ? String(referenceSet.reps)
      : exercise?.previousPerformance
        ? String(exercise.previousPerformance.reps)
        : "",
    exerciseLog: exercise?.log ?? "",
  };
}

function EditableSetRow({
  isPending,
  isSelected,
  onPatch,
  onSelect,
  set,
}: EditableSetRowProps) {
  const [type, setType] = useState<WorkoutSetType>(set.type);
  const [loadKg, setLoadKg] = useState(String(set.loadKg));
  const [reps, setReps] = useState(String(set.reps));

  function commitNumericField(key: "loadKg" | "reps", rawValue: string) {
    const normalized = normalizeNumberInput(rawValue).trim();
    const parsedValue = Number(normalized);

    if (!normalized || Number.isNaN(parsedValue)) {
      return;
    }

    const nextValue = key === "reps" ? Math.round(parsedValue) : parsedValue;

    if (nextValue === set[key]) {
      return;
    }

    onPatch(set.id, {
      [key]: nextValue,
    });
  }

  return (
    <div
      className={cn(
        "grid grid-cols-[74px_78px_78px_48px] items-center border-b border-[#24262d] px-3 py-3 last:border-b-0 lg:grid-cols-[110px_minmax(160px,1fr)_minmax(160px,1fr)_64px] lg:px-5",
        isSelected && "bg-[#191a20]",
      )}
      onClick={onSelect}
    >
      <div className="grid justify-items-center gap-1">
        <span className="text-[10px] font-black uppercase tracking-wide text-[#7d8596]">
          #{set.order + 1}
        </span>
        <select
          className={cn(
            "h-7 w-full rounded border px-1 text-center text-[11px] font-black outline-none",
            setTypeUi[type].badgeClassName,
          )}
          disabled={isPending}
          onChange={(event) => {
            const nextType = event.target.value as WorkoutSetType;

            setType(nextType);
            onPatch(set.id, {
              type: nextType,
            });
          }}
          value={type}
        >
          {workoutSetTypeOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {setTypeUi[option.value].shortLabel}
            </option>
          ))}
        </select>
      </div>

      <input
        className="mx-auto h-10 w-16 rounded border border-[#30323a] bg-[#07080b] px-2 text-center text-[15px] font-black outline-none focus:border-white lg:h-11 lg:w-full"
        disabled={isPending}
        inputMode="decimal"
        onBlur={(event) => commitNumericField("loadKg", event.target.value)}
        onChange={(event) => setLoadKg(event.target.value)}
        value={loadKg}
      />

      <input
        className="mx-auto h-10 w-16 rounded border border-[#30323a] bg-[#07080b] px-2 text-center text-[15px] font-black outline-none focus:border-white lg:h-11 lg:w-full"
        disabled={isPending}
        inputMode="numeric"
        onBlur={(event) => commitNumericField("reps", event.target.value)}
        onChange={(event) => setReps(event.target.value)}
        value={reps}
      />

      <button
        className={cn(
          "ml-auto grid h-9 w-9 place-items-center rounded-md",
          set.completed
            ? "bg-[#35c995] text-[#071018]"
            : "bg-[#2f3036] text-[#aeb6c7]",
        )}
        disabled={isPending}
        onClick={(event) => {
          event.stopPropagation();
          onPatch(set.id, {
            completed: !set.completed,
          });
        }}
        type="button"
      >
        <AppIcon className="h-5 w-5" name="check" strokeWidth={3} />
      </button>
    </div>
  );
}

export function TrainingClient({ initialSession }: TrainingClientProps) {
  const router = useRouter();
  const initialExercise = getCurrentExercise(initialSession);
  const initialDraftState = buildExerciseDraftState(initialExercise);
  const [session, setSession] = useState(initialSession);
  const [selectedSetId, setSelectedSetId] = useState<string | null>(
    initialDraftState.selectedSetId,
  );
  const [draftType, setDraftType] = useState<WorkoutSetType>(
    initialDraftState.draftType,
  );
  const [draftLoadKg, setDraftLoadKg] = useState(initialDraftState.draftLoadKg);
  const [draftReps, setDraftReps] = useState(initialDraftState.draftReps);
  const [exerciseLog, setExerciseLog] = useState(initialDraftState.exerciseLog);
  const [elapsedSeconds, setElapsedSeconds] = useState(() =>
    Math.max(
      0,
      Math.floor((Date.now() - new Date(initialSession.startedAt).getTime()) / 1000),
    ),
  );
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const currentExerciseIndex = useMemo(() => {
    const index = session.exercises.findIndex(
      (exercise) => exercise.order === session.currentExerciseOrder,
    );

    return index >= 0 ? index : 0;
  }, [session.currentExerciseOrder, session.exercises]);
  const currentExercise = session.exercises[currentExerciseIndex] ?? null;
  const selectedSet =
    currentExercise?.sets.find((set) => set.id === selectedSetId) ?? null;

  useEffect(() => {
    const timer = window.setInterval(() => {
      setElapsedSeconds(
        Math.max(
          0,
          Math.floor((Date.now() - new Date(session.startedAt).getTime()) / 1000),
        ),
      );
    }, 1000);

    return () => {
      window.clearInterval(timer);
    };
  }, [session.startedAt]);

  async function refreshSession(sessionId: string) {
    const response = await fetch(`/api/workout-sessions/${sessionId}`);
    const result = await parseApiResponse<WorkoutSessionResponseDto>(response);

    setSession(result.session);
  }

  function runMutation(callback: () => Promise<void>) {
    if (isPending) {
      return;
    }

    setError(null);
    setNotice(null);

    startTransition(async () => {
      try {
        await callback();
      } catch (mutationError) {
        setError((mutationError as ParsedApiError).message);
      }
    });
  }

  function handleExerciseChange(nextIndex: number) {
    const nextExercise = session.exercises[nextIndex];

    if (!nextExercise) {
      return;
    }

    runMutation(async () => {
      const response = await fetch(`/api/workout-sessions/${session.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          currentExerciseOrder: nextExercise.order,
        }),
      });

      const result = await parseApiResponse<WorkoutSessionResponseDto>(response);
      const refreshedExercise = getCurrentExercise(result.session);
      const nextDraftState = buildExerciseDraftState(refreshedExercise);

      setSession(result.session);
      setSelectedSetId(nextDraftState.selectedSetId);
      setDraftType(nextDraftState.draftType);
      setDraftLoadKg(nextDraftState.draftLoadKg);
      setDraftReps(nextDraftState.draftReps);
      setExerciseLog(nextDraftState.exerciseLog);
    });
  }

  function handleSetPatch(
    setId: string,
    payload: Partial<Pick<WorkoutSetDto, "type" | "loadKg" | "reps" | "completed">>,
  ) {
    runMutation(async () => {
      const response = await fetch(`/api/workout-sets/${setId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      await parseApiResponse<WorkoutSetResponseDto>(response);
      await refreshSession(session.id);
    });
  }

  function handleAddSet() {
    if (!currentExercise) {
      return;
    }

    const loadKg = Number(normalizeNumberInput(draftLoadKg));
    const reps = Number(normalizeNumberInput(draftReps));

    if (Number.isNaN(loadKg) || Number.isNaN(reps)) {
      setError("Preencha carga e repeticoes com numeros validos.");
      return;
    }

    runMutation(async () => {
      const response = await fetch(
        `/api/workout-sessions/${session.id}/exercises/${currentExercise.id}/sets`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            type: draftType,
            loadKg,
            reps: Math.round(reps),
            completed: false,
          }),
        },
      );

      const result = await parseApiResponse<WorkoutSetResponseDto>(response);

      setSelectedSetId(result.set.id);
      await refreshSession(session.id);
    });
  }

  function handleRepeatSet() {
    if (!currentExercise) {
      return;
    }

    runMutation(async () => {
      const response = await fetch(
        `/api/workout-sessions/${session.id}/exercises/${currentExercise.id}/sets/repeat-previous`,
        {
          method: "POST",
        },
      );
      const result = await parseApiResponse<RepeatWorkoutSetResponseDto>(response);

      setSelectedSetId(result.set.id);
      await refreshSession(session.id);
    });
  }

  function handleDeleteSelectedSet() {
    if (!selectedSet) {
      return;
    }

    runMutation(async () => {
      const response = await fetch(`/api/workout-sets/${selectedSet.id}`, {
        method: "DELETE",
      });

      await parseApiResponse(response);
      setSelectedSetId(null);
      await refreshSession(session.id);
    });
  }

  function handleSaveLog() {
    if (!currentExercise) {
      return;
    }

    runMutation(async () => {
      const response = await fetch(
        `/api/workout-sessions/${session.id}/exercises/${currentExercise.id}/log`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            log: exerciseLog,
          }),
        },
      );

      await parseApiResponse(response);
      setNotice("Log salvo.");
      await refreshSession(session.id);
    });
  }

  function handleCancelWorkout() {
    if (!window.confirm("Cancelar este treino em progresso?")) {
      return;
    }

    runMutation(async () => {
      const response = await fetch(`/api/workout-sessions/${session.id}/cancel`, {
        method: "POST",
      });

      await parseApiResponse(response);
      router.push("/workouts");
      router.refresh();
    });
  }

  function handleFinishWorkout() {
    runMutation(async () => {
      const response = await fetch(`/api/workout-sessions/${session.id}/finish`, {
        method: "POST",
      });
      const result =
        await parseApiResponse<FinishWorkoutSessionResponseDto>(response);

      storeFinishedWorkoutSummary(session.id, result);
      router.push(`/training/summary?sessionId=${session.id}`);
    });
  }

  if (!currentExercise) {
    return null;
  }

  return (
    <>
      <header className="flex h-[69px] items-center justify-between border-b border-[#23242a] px-4 lg:mx-auto lg:max-w-[1180px] lg:border-b-0 lg:px-10 lg:pt-8">
        <div className="flex items-center gap-3">
          <h1 className="text-[19px] font-black uppercase leading-none tracking-[-0.04em]">
            {session.templateName}
          </h1>
          <span className="flex items-center gap-1 rounded border border-[#174789] bg-[#071c3d] px-2 py-1 font-mono text-[12px] text-[#2f7bff]">
            <AppIcon className="h-3.5 w-3.5" name="timer" />
            {formatDurationClock(elapsedSeconds)}
          </span>
        </div>

        <button
          className="rounded bg-[#241115] px-3 py-2 text-xs font-black uppercase text-[#ff9aa5]"
          disabled={isPending}
          onClick={handleCancelWorkout}
          type="button"
        >
          Cancelar
        </button>
      </header>

      <div className="px-4 pb-48 pt-4 lg:mx-auto lg:max-w-[1180px] lg:px-10 lg:pb-36 lg:pt-4">
        <section className="relative">
          <div className="pr-12">
            <p className="text-xs font-black uppercase tracking-wide text-[#2f7bff]">
              Exercicio {currentExerciseIndex + 1} de {session.exercises.length}
            </p>
            <h2 className="mt-2 text-[30px] font-black leading-8 tracking-[-0.07em]">
              {currentExercise.exerciseName}
            </h2>
            <p className="mt-1 text-[14px] text-[#aeb6c7]">
              Ultima vez:{" "}
              <span className="font-black text-white">
                {formatPreviousPerformance(currentExercise.previousPerformance)}
              </span>
            </p>
            {currentExercise.previousPerformance?.log ? (
              <div className="mt-3 rounded-md border border-[#2a2c33] bg-[#101116] px-3 py-2">
                <p className="text-[11px] font-black uppercase tracking-wide text-[#7f9bd2]">
                  Log anterior
                </p>
                <p className="mt-1 text-[13px] leading-5 text-[#d9deea]">
                  {currentExercise.previousPerformance.log}
                </p>
              </div>
            ) : null}
          </div>

          {currentExercise.exerciseId ? (
            <Link
              aria-label="Historico do exercicio"
              className="absolute right-0 top-0 grid h-10 w-10 place-items-center rounded-full bg-[#2a2b30] text-[#9fa5b3]"
              href={`/progress/${currentExercise.exerciseId}`}
            >
              <AppIcon className="h-5 w-5" name="history" />
            </Link>
          ) : null}
        </section>

        <div className="mt-4 grid grid-cols-3 gap-2">
          {[
            [String(session.summary.validSetCount), "Series validas"],
            [formatCompactVolumeKg(session.summary.volumeKg), "Volume"],
            [String(session.summary.prCount), "PRs"],
          ].map(([value, label]) => (
            <SurfaceCard className="px-3 py-4 text-center" key={label}>
              <p className="text-[23px] font-black leading-none tracking-[-0.05em]">
                {value}
              </p>
              <p className="mt-2 text-[11px] font-black uppercase text-[#aeb6c7]">
                {label}
              </p>
            </SurfaceCard>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between gap-3">
          <button
            className="flex h-10 items-center justify-center gap-2 rounded bg-[#24262d] px-4 text-xs font-black uppercase text-[#b8bfce] disabled:opacity-50"
            disabled={isPending || currentExerciseIndex === 0}
            onClick={() => handleExerciseChange(currentExerciseIndex - 1)}
            type="button"
          >
            <AppIcon className="h-4 w-4" name="back" />
            Anterior
          </button>
          <button
            className="flex h-10 items-center justify-center gap-2 rounded bg-[#24262d] px-4 text-xs font-black uppercase text-[#b8bfce] disabled:opacity-50"
            disabled={isPending || currentExerciseIndex === session.exercises.length - 1}
            onClick={() => handleExerciseChange(currentExerciseIndex + 1)}
            type="button"
          >
            Proximo
            <AppIcon className="h-4 w-4" name="arrowRight" />
          </button>
        </div>

        <section className="mt-5 overflow-hidden rounded-xl border border-[#282a31] bg-[#111216] lg:mx-auto lg:max-w-[900px]">
          <div className="grid grid-cols-[74px_78px_78px_48px] border-b border-[#282a31] px-3 py-3 text-center text-[11px] font-black uppercase tracking-wide text-[#aeb6c7] lg:grid-cols-[110px_minmax(160px,1fr)_minmax(160px,1fr)_64px] lg:px-5">
            <span>Tipo</span>
            <span>Carga</span>
            <span>Reps</span>
            <span>OK</span>
          </div>

          {currentExercise.sets.length > 0 ? (
            currentExercise.sets.map((set) => (
              <EditableSetRow
                isPending={isPending}
                isSelected={selectedSetId === set.id}
                key={`${set.id}-${set.type}-${set.loadKg}-${set.reps}-${set.completed}`}
                onPatch={handleSetPatch}
                onSelect={() => setSelectedSetId(set.id)}
                set={set}
              />
            ))
          ) : (
            <div className="px-4 py-5 text-sm font-semibold text-[#aeb6c7]">
              Nenhuma serie registrada ainda.
            </div>
          )}
        </section>

        <SurfaceCard className="mt-4 px-4 py-4 lg:mx-auto lg:max-w-[900px]">
          <div className="grid grid-cols-[88px_1fr_1fr] gap-2 lg:grid-cols-[150px_1fr_1fr]">
            <label className="grid gap-1">
              <span className="text-[10px] font-black uppercase text-[#aeb6c7]">
                Tipo
              </span>
              <select
                className="h-11 rounded border border-[#30323a] bg-[#07080b] px-2 text-sm font-black outline-none focus:border-white"
                disabled={isPending}
                onChange={(event) =>
                  setDraftType(event.target.value as WorkoutSetType)
                }
                value={draftType}
              >
                {workoutSetTypeOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-1">
              <span className="text-[10px] font-black uppercase text-[#aeb6c7]">
                Carga
              </span>
              <input
                className="h-11 rounded border border-[#30323a] bg-[#07080b] px-3 text-[16px] font-black outline-none focus:border-white"
                disabled={isPending}
                inputMode="decimal"
                onChange={(event) => setDraftLoadKg(event.target.value)}
                value={draftLoadKg}
              />
            </label>
            <label className="grid gap-1">
              <span className="text-[10px] font-black uppercase text-[#aeb6c7]">
                Reps
              </span>
              <input
                className="h-11 rounded border border-[#30323a] bg-[#07080b] px-3 text-[16px] font-black outline-none focus:border-white"
                disabled={isPending}
                inputMode="numeric"
                onChange={(event) => setDraftReps(event.target.value)}
                value={draftReps}
              />
            </label>
          </div>

          <div className="mt-3 grid grid-cols-3 gap-2">
            <button
              className="flex h-11 items-center justify-center gap-2 rounded bg-[#24262d] text-xs font-black uppercase text-[#b8bfce] disabled:opacity-60"
              disabled={isPending}
              onClick={handleRepeatSet}
              type="button"
            >
              <AppIcon className="h-4 w-4" name="rotate" />
              Repetir
            </button>
            <button
              className="flex h-11 items-center justify-center gap-2 rounded bg-[#3268df] text-xs font-black uppercase text-[#071018] disabled:opacity-60"
              disabled={isPending}
              onClick={handleAddSet}
              type="button"
            >
              <AppIcon className="h-4 w-4" name="plus" />
              Adicionar
            </button>
            <button
              className="flex h-11 items-center justify-center rounded border border-[#5d2f35] bg-[#241115] text-xs font-black uppercase text-[#ff9aa5] disabled:opacity-60"
              disabled={isPending || !selectedSet}
              onClick={handleDeleteSelectedSet}
              type="button"
            >
              Remover
            </button>
          </div>
        </SurfaceCard>

        <section className="mt-4 lg:mx-auto lg:max-w-[900px]">
          <div className="mb-2 flex items-center justify-between">
            <label
              className="text-[12px] font-black uppercase tracking-wide text-[#d9deea]"
              htmlFor="exercise-log"
            >
              Log do exercicio
            </label>
            <span className="text-[11px] font-black uppercase tracking-wide text-[#747b8c]">
              Opcional
            </span>
          </div>
          <textarea
            className="min-h-28 w-full resize-none rounded-md border border-[#30323a] bg-[#0b0c10] px-3 py-3 text-[15px] leading-5 text-white outline-none placeholder:text-[#6f7584] focus:border-white"
            id="exercise-log"
            onChange={(event: ChangeEvent<HTMLTextAreaElement>) =>
              setExerciseLog(event.target.value)
            }
            placeholder="Ex.: manter a carga e melhorar a execucao antes de progredir."
            rows={4}
            value={exerciseLog}
          />
          <button
            className="mt-3 flex h-11 w-full items-center justify-center rounded border border-[#30323a] bg-[#111216] text-sm font-black uppercase text-white disabled:opacity-60"
            disabled={isPending}
            onClick={handleSaveLog}
            type="button"
          >
            Salvar log
          </button>
        </section>

        {error ? (
          <p className="mt-4 rounded border border-[#5d2f35] bg-[#241115] px-3 py-2 text-sm font-semibold text-[#ff9aa5]">
            {error}
          </p>
        ) : null}

        {notice ? (
          <p className="mt-4 rounded border border-[#225943] bg-[#0e211a] px-3 py-2 text-sm font-semibold text-[#8ef0be]">
            {notice}
          </p>
        ) : null}

        <SurfaceCard className="mt-4 border-l-[3px] border-l-[#2f7bff] bg-[#08090c] px-4 py-4 lg:mx-auto lg:max-w-[900px]">
          <MiniLabel className="text-[#2f7bff]">Resumo do exercicio</MiniLabel>
          <div className="mt-2 flex items-center justify-between gap-3">
            <div>
              <h3 className="text-[18px] font-black">
                {countValidSets(currentExercise.sets)} series validas
              </h3>
              <p className="mt-1 text-sm text-[#aeb6c7]">
                {currentExercise.sets.length} series totais registradas
              </p>
            </div>
            <p className="font-mono text-[15px] font-black">
              {formatCompactVolumeKg(
                currentExercise.sets
                  .filter((set) => set.completed && set.countsForVolume)
                  .reduce((total, set) => total + set.loadKg * set.reps, 0),
              )}
            </p>
          </div>
        </SurfaceCard>
      </div>

      <div className="desktop-action-bar fixed bottom-[74px] left-1/2 z-40 w-full max-w-[390px] -translate-x-1/2 bg-[#07080b] px-4 pb-2 pt-3 shadow-[0_-24px_42px_rgba(49,196,141,0.16)] lg:sticky lg:bottom-0 lg:left-auto lg:mx-auto lg:max-w-[1180px] lg:translate-x-0 lg:bg-[#07080b] lg:px-10 lg:pb-5 lg:pt-4">
        <button
          className="flex h-[53px] w-full items-center justify-center gap-3 rounded bg-[#35bd91] text-[16px] font-black uppercase text-[#071018] disabled:opacity-60"
          disabled={isPending}
          onClick={handleFinishWorkout}
          type="button"
        >
          <AppIcon className="h-5 w-5" name="check" strokeWidth={3} />
          Finalizar treino
        </button>
      </div>
    </>
  );
}
