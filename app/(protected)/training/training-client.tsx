"use client";

import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Flag,
  Trash2,
  TrendingUp,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { rememberActiveWorkout } from "@/app/active-workout";
import { parseApiResponse, toUserMessage } from "@/app/client-api";
import { MuscleThumb } from "@/app/components/body-map";
import { ConfirmDialog, Dialog } from "@/app/components/dialog";
import { SetTypeGrid } from "@/app/components/set-type";
import {
  buttonClass,
  Card,
  cn,
  Figure,
  iconButtonClass,
  Notice,
} from "@/app/components/ui";
import { workoutPlate } from "@/app/plates";
import {
  countValidSets,
  formatCompactVolumeKg,
  formatDecimal,
  formatDurationClock,
  formatLoadKg,
  setTypeUi,
  validVolumeKg,
} from "@/app/workout-ui";
import type {
  ExercisePlanDto,
  FinishWorkoutSessionResponseDto,
  SessionExerciseDto,
  WorkoutSessionDto,
  WorkoutSessionResponseDto,
  WorkoutSetResponseDto,
} from "@/lib/workouts/dtos";

import { createRest, RestTimer, type Rest } from "./rest-timer";
import { parseSetDraft, SetComposer, type SetDraft } from "./set-composer";
import { SetRow, type SetPatch } from "./set-row";
import { storeFinishedWorkoutSummary } from "./training-summary-storage";

type OpenDialog = "cancel" | "finish" | null;

function currentIndexOf(session: WorkoutSessionDto) {
  const index = session.exercises.findIndex(
    (exercise) => exercise.order === session.currentExerciseOrder,
  );

  return Math.max(0, index);
}

/** The next set starts from the last one, the previous workout or the plan. */
function buildDraft(exercise?: SessionExerciseDto): SetDraft {
  const lastSet = exercise?.sets.at(-1);
  const previous = exercise?.previousPerformance;
  const reference = lastSet ?? previous;

  return {
    loadKg: reference
      ? formatDecimal(reference.loadKg)
      : /peso corporal/i.test(exercise?.equipment ?? "")
        ? "0"
        : "",
    reps: String(reference?.reps ?? exercise?.plan?.targetRepRange.min ?? ""),
    type: lastSet?.type ?? previous?.setType ?? "normal",
  };
}

function elapsedSince(startedAt: string) {
  return Math.max(
    0,
    Math.floor((Date.now() - new Date(startedAt).getTime()) / 1000),
  );
}

function Clock({ startedAt }: { startedAt: string }) {
  const [seconds, setSeconds] = useState(() => elapsedSince(startedAt));

  useEffect(() => {
    const timer = window.setInterval(
      () => setSeconds(elapsedSince(startedAt)),
      1000,
    );

    return () => window.clearInterval(timer);
  }, [startedAt]);

  return (
    <span className="tabular-nums" suppressHydrationWarning>
      {formatDurationClock(seconds)}
    </span>
  );
}

/** Done means every planned working set is in, not just a warm-up. */
function isExerciseDone(exercise: SessionExerciseDto) {
  return (
    exercise.sets.every((set) => set.completed) &&
    countValidSets(exercise.sets) >= (exercise.plan?.plannedSets ?? 1)
  );
}

function formatRepRange({ max, min }: ExercisePlanDto["targetRepRange"]) {
  return min === max ? String(min) : `${min} a ${max}`;
}

function ExercisePicker({
  currentIndex,
  exercises,
  onSelect,
}: {
  currentIndex: number;
  exercises: SessionExerciseDto[];
  onSelect: (index: number) => void;
}) {
  const currentRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    currentRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
      inline: "center",
    });
  }, [currentIndex]);

  return (
    <nav
      aria-label="Exercícios do treino"
      className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 py-1 lg:mx-0 lg:grid lg:gap-1 lg:p-0"
    >
      {exercises.map((exercise, index) => {
        const isCurrent = index === currentIndex;
        const isDone = isExerciseDone(exercise);

        return (
          <button
            aria-current={isCurrent ? "step" : undefined}
            aria-label={`${index + 1}. ${exercise.exerciseName}${isDone ? ", concluído" : ""}`}
            className={cn(
              "relative flex shrink-0 items-center gap-3 rounded-tile text-left transition-colors lg:p-2",
              isCurrent ? "lg:bg-surface-2" : "hover:bg-surface-2/60",
            )}
            key={exercise.id}
            onClick={() => onSelect(index)}
            ref={isCurrent ? currentRef : undefined}
            type="button"
          >
            <span className="relative">
              <MuscleThumb
                className={cn(
                  "transition-shadow",
                  isCurrent && "ring-2 ring-plate-bright",
                  !isCurrent && "opacity-70",
                )}
                muscleGroup={exercise.muscleGroup}
              />
              {isDone ? (
                <span className="absolute right-1 bottom-1 grid size-5 place-items-center rounded-full bg-plate text-plate-ink">
                  <Check className="size-3.5" strokeWidth={3.5} />
                </span>
              ) : null}
            </span>
            <span className="hidden min-w-0 lg:block">
              <span
                className={cn(
                  "line-clamp-2 text-sm leading-snug font-semibold",
                  !isCurrent && "text-chalk-2",
                )}
              >
                {exercise.exerciseName}
              </span>
              <span className="text-xs text-chalk-3">
                {exercise.plan
                  ? `${countValidSets(exercise.sets)} de ${exercise.plan.plannedSets} séries`
                  : `${countValidSets(exercise.sets)} séries válidas`}
              </span>
            </span>
          </button>
        );
      })}
    </nav>
  );
}

function PreviousPerformance({ exercise }: { exercise: SessionExerciseDto }) {
  const previous = exercise.previousPerformance;

  if (!previous) {
    return (
      <p className="mt-5 rounded-tile bg-surface px-4 py-3.5 text-sm text-chalk-2">
        Primeira vez neste exercício. O que você registrar hoje vira a
        referência.
      </p>
    );
  }

  return (
    <div className="mt-5 rounded-tile bg-surface px-4 py-3.5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <p className="text-sm text-chalk-3">
          Última vez, {setTypeUi[previous.setType].label.toLowerCase()}
        </p>
        <p className="type-figure text-xl">
          {formatLoadKg(previous.loadKg)}
          <span className="px-1.5 text-chalk-3">×</span>
          {previous.reps}
        </p>
      </div>
      {previous.log ? (
        <p className="mt-2.5 border-t border-line pt-2.5 text-sm leading-relaxed text-chalk-2">
          {previous.log}
        </p>
      ) : null}
    </div>
  );
}

export function TrainingClient({
  initialSession,
}: {
  initialSession: WorkoutSessionDto;
}) {
  const router = useRouter();
  const [session, setSession] = useState(initialSession);
  const [currentIndex, setCurrentIndex] = useState(() =>
    currentIndexOf(initialSession),
  );
  const exercise = session.exercises[currentIndex];
  const [draft, setDraft] = useState(() => buildDraft(exercise));
  const [logDraft, setLogDraft] = useState<string | null>(null);
  const [openSetId, setOpenSetId] = useState<string | null>(null);
  const [openDialog, setOpenDialog] = useState<OpenDialog>(null);
  const [rest, setRest] = useState<Rest | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const queueRef = useRef<Promise<unknown>>(Promise.resolve());
  const pendingRef = useRef(0);
  // State is too late to stop a double tap, which lands before the re-render.
  const isAddingRef = useRef(false);
  const isLeavingRef = useRef(false);
  const confirmedSessionRef = useRef(initialSession);

  const openSet = exercise?.sets.find((set) => set.id === openSetId);
  const parsedDraft = parseSetDraft(draft);
  const pendingSets = session.exercises
    .flatMap(({ sets }) => sets)
    .filter((set) => !set.completed).length;

  async function refreshSession() {
    const response = await fetch(`/api/workout-sessions/${session.id}`);
    const result = await parseApiResponse<WorkoutSessionResponseDto>(response);

    if (result.session.status !== "in_progress") {
      // Finished or cancelled elsewhere: let the server decide what to show.
      router.refresh();
      return;
    }

    confirmedSessionRef.current = result.session;

    if (pendingRef.current === 0) {
      setSession(result.session);
    }
  }

  /**
   * Runs changes one at a time, in order, so no tap is lost while another is
   * being saved. The screen already shows the change; the server confirms it
   * once the queue is empty.
   */
  function enqueue<T>(task: () => Promise<T>): Promise<T | null> {
    setError(null);
    pendingRef.current += 1;

    const run = queueRef.current.then(async () => {
      let failure: unknown = null;
      let result: T | null = null;

      try {
        result = await task();
      } catch (taskError) {
        failure = taskError;
      }

      pendingRef.current -= 1;

      if (failure) {
        setError(toUserMessage(failure));
      }

      if (pendingRef.current === 0) {
        await refreshSession().catch((refreshError) => {
          // Never leave a change on screen that the server did not accept.
          setError(toUserMessage(refreshError));
          setSession(confirmedSessionRef.current);
        });
      }

      return result;
    });

    queueRef.current = run;

    return run;
  }

  function send<T>(path: string, method: string, body?: unknown) {
    return async () => {
      const response = await fetch(path, {
        method,
        ...(body === undefined
          ? {}
          : {
              body: JSON.stringify(body),
              headers: { "Content-Type": "application/json" },
            }),
      });

      return parseApiResponse<T>(response);
    };
  }

  function updateExercise(
    exerciseId: string,
    update: (exercise: SessionExerciseDto) => SessionExerciseDto,
  ) {
    setSession((current) => ({
      ...current,
      exercises: current.exercises.map((item) =>
        item.id === exerciseId ? update(item) : item,
      ),
    }));
  }

  if (!exercise) {
    return null;
  }

  const exercisePath = `/api/workout-sessions/${session.id}/exercises/${exercise.id}`;

  function saveLog() {
    const log = logDraft?.trim();

    setLogDraft(null);

    if (log === undefined || log === (exercise!.log ?? "")) {
      return;
    }

    updateExercise(exercise!.id, (item) => ({ ...item, log }));
    void enqueue(send(`${exercisePath}/log`, "PATCH", { log }));
  }

  function selectExercise(index: number) {
    const next = session.exercises[index];

    if (!next || index === currentIndex) {
      return;
    }

    saveLog();
    setCurrentIndex(index);
    setDraft(buildDraft(next));
    setOpenSetId(null);
    window.scrollTo({ top: 0 });
    void enqueue(
      send(`/api/workout-sessions/${session.id}`, "PATCH", {
        currentExerciseOrder: next.order,
      }),
    );
  }

  function startRest() {
    setRest(createRest(exercise?.plan?.restSeconds ?? 90));
  }

  function patchSet(setId: string, patch: SetPatch) {
    updateExercise(exercise!.id, (item) => ({
      ...item,
      sets: item.sets.map((set) =>
        set.id === setId ? { ...set, ...patch } : set,
      ),
    }));

    if (patch.completed !== undefined) {
      if (patch.completed) {
        startRest();
      } else {
        setRest(null);
      }
    }

    void enqueue(send(`/api/workout-sets/${setId}`, "PATCH", patch));
  }

  async function addSet(completed: boolean) {
    if (!parsedDraft || isAddingRef.current) {
      return;
    }

    const targetId = exercise!.id;

    isAddingRef.current = true;
    setIsAdding(true);

    const result = await enqueue(
      send<WorkoutSetResponseDto>(`${exercisePath}/sets`, "POST", {
        ...parsedDraft,
        completed,
      }),
    );

    if (result) {
      if (completed) {
        startRest();
      }

      updateExercise(targetId, (item) =>
        item.sets.some((set) => set.id === result.set.id)
          ? item
          : { ...item, sets: [...item.sets, result.set] },
      );
    }

    isAddingRef.current = false;
    setIsAdding(false);
  }

  async function repeatSet() {
    const lastSet = exercise!.sets.at(-1);

    if (isAddingRef.current || !lastSet) {
      return;
    }

    isAddingRef.current = true;
    setIsAdding(true);
    await enqueue(send(`${exercisePath}/sets/repeat-previous`, "POST"));
    isAddingRef.current = false;
    setIsAdding(false);
  }

  function removeSet(setId: string) {
    setOpenSetId(null);
    updateExercise(exercise!.id, (item) => ({
      ...item,
      sets: item.sets.filter((set) => set.id !== setId),
    }));
    void enqueue(send(`/api/workout-sets/${setId}`, "DELETE"));
  }

  async function leave(action: "cancel" | "finish") {
    if (isLeavingRef.current) {
      return;
    }

    isLeavingRef.current = true;
    setIsLeaving(true);
    setError(null);

    if (action === "finish") {
      saveLog();
    }

    // Every change typed before this tap has to reach the server first.
    await queueRef.current;

    try {
      const result = await send<FinishWorkoutSessionResponseDto>(
        `/api/workout-sessions/${session.id}/${action}`,
        "POST",
      )();

      rememberActiveWorkout(false);

      if (action === "finish") {
        storeFinishedWorkoutSummary(session.id, result);
        router.replace(`/training/summary?sessionId=${session.id}`);
      } else {
        router.replace("/workouts");
        router.refresh();
      }
    } catch (leaveError) {
      setOpenDialog(null);
      isLeavingRef.current = false;
      setIsLeaving(false);
      setError(toUserMessage(leaveError));
    }
  }

  const validSets = countValidSets(exercise.sets);
  const emptyExercises = session.exercises.filter(
    ({ sets }) => sets.length === 0,
  ).length;
  const hasAnySet = session.exercises.some(({ sets }) => sets.length > 0);
  const isLastExercise = currentIndex === session.exercises.length - 1;

  return (
    <div
      data-plate={workoutPlate({
        name: session.templateName,
        focus: session.focus,
      })}
    >
      <header className="flex items-center gap-3">
        <Link
          aria-label="Minimizar treino"
          className={iconButtonClass()}
          href="/dashboard"
        >
          <ChevronDown strokeWidth={1.75} />
        </Link>
        <div className="min-w-0 flex-1">
          <h1 className="truncate leading-tight font-bold">
            {session.templateName}
          </h1>
          <p className="text-sm leading-tight font-medium text-chalk-3">
            <Clock startedAt={session.startedAt} />
          </p>
        </div>
        <button
          aria-label="Cancelar treino"
          className={iconButtonClass()}
          onClick={() => setOpenDialog("cancel")}
          title="Cancelar treino"
          type="button"
        >
          <X strokeWidth={1.75} />
        </button>
        <button
          aria-label="Finalizar treino"
          className={buttonClass({ variant: "secondary" })}
          onClick={() => setOpenDialog("finish")}
          type="button"
        >
          Finalizar
        </button>
      </header>

      <div className="mt-5 grid grid-cols-1 items-start gap-x-8 lg:mt-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <aside className="min-w-0 lg:order-2 lg:sticky lg:top-9">
          <ExercisePicker
            currentIndex={currentIndex}
            exercises={session.exercises}
            onSelect={selectExercise}
          />
          <Card className="mt-5 hidden p-5 lg:flex lg:gap-8">
            <Figure
              label="séries válidas"
              value={session.summary.validSetCount}
            />
            <Figure
              label="de volume"
              value={formatCompactVolumeKg(session.summary.volumeKg)}
            />
          </Card>
        </aside>

        <div className="mt-5 min-w-0 lg:mt-0">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-sm font-medium text-chalk-3">
                Exercício {currentIndex + 1} de {session.exercises.length}
              </p>
              <h2 className="type-title mt-1 break-words">
                {exercise.exerciseName}
              </h2>
              {exercise.plan ? (
                <p className="mt-2 text-chalk-2">
                  {exercise.plan.plannedSets}{" "}
                  {exercise.plan.plannedSets === 1 ? "série" : "séries"} de{" "}
                  {formatRepRange(exercise.plan.targetRepRange)} repetições
                </p>
              ) : null}
              {exercise.plan?.note ? (
                <p className="mt-1 text-sm text-chalk-3">
                  {exercise.plan.note}
                </p>
              ) : null}
            </div>
            {exercise.exerciseId ? (
              <Link
                aria-label="Ver progressão do exercício"
                className={iconButtonClass()}
                href={`/progress/${exercise.exerciseId}`}
              >
                <TrendingUp strokeWidth={1.75} />
              </Link>
            ) : null}
          </div>

          <PreviousPerformance exercise={exercise} />

          {exercise.sets.length > 0 ? (
            <section aria-label="Séries registradas" className="mt-6">
              <div className="flex items-baseline justify-between gap-4 px-1">
                <h3 className="font-bold">
                  {validSets}
                  {exercise.plan ? ` de ${exercise.plan.plannedSets}` : ""}{" "}
                  {(exercise.plan?.plannedSets ?? validSets) === 1
                    ? "série válida"
                    : "séries válidas"}
                </h3>
                <p className="text-sm font-medium text-chalk-3">
                  {formatCompactVolumeKg(validVolumeKg(exercise.sets))}
                </p>
              </div>
              <ol className="mt-3 grid gap-2">
                {exercise.sets.map((set, index) => (
                  <SetRow
                    index={index}
                    key={set.id}
                    onOpen={() => setOpenSetId(set.id)}
                    onPatch={(patch) => patchSet(set.id, patch)}
                    set={set}
                  />
                ))}
              </ol>
            </section>
          ) : null}

          <div className="mt-6">
            <SetComposer
              canRepeat={exercise.sets.length > 0}
              draft={draft}
              equipment={exercise.equipment}
              isAdding={isAdding}
              onAdd={addSet}
              onChange={setDraft}
              onRepeat={repeatSet}
            />
          </div>

          <div className="mt-6">
            <label className="block">
              <span className="flex items-baseline justify-between gap-3 px-1">
                <span className="font-bold">Log do exercício</span>
                <span className="text-[13px] text-chalk-3">
                  Salva sozinho
                </span>
              </span>
              <textarea
                className="mt-3 min-h-24 w-full resize-y rounded-tile border border-transparent bg-surface px-4 py-3 text-base leading-relaxed outline-none placeholder:text-chalk-3 focus:border-chalk-3"
                maxLength={2000}
                onBlur={saveLog}
                onChange={(event) => setLogDraft(event.target.value)}
                placeholder="Ex.: subir 2,5 kg quando fechar 10 limpas."
                rows={3}
                value={logDraft ?? exercise.log ?? ""}
              />
            </label>
          </div>

          <div className={cn("mt-5 flex items-center justify-between gap-3", rest && "max-lg:mb-16")}>
            <button
              className={buttonClass({ variant: "ghost" })}
              disabled={currentIndex === 0}
              onClick={() => selectExercise(currentIndex - 1)}
              type="button"
            >
              <ChevronLeft />
              Anterior
            </button>
            {isLastExercise ? (
              <button
                className={buttonClass({ variant: "secondary" })}
                onClick={() => setOpenDialog("finish")}
                type="button"
              >
                <Flag strokeWidth={1.75} />
                Finalizar treino
              </button>
            ) : (
              <button
                className={buttonClass({ variant: "secondary" })}
                onClick={() => selectExercise(currentIndex + 1)}
                type="button"
              >
                Próximo
                <ArrowRight />
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 bg-linear-to-t from-bg from-70% to-transparent px-5 pt-8 pb-[calc(1rem+env(safe-area-inset-bottom))] lg:pointer-events-none lg:from-transparent lg:pb-8">
        {error ? (
          <div className="pointer-events-auto mx-auto mb-2 flex max-w-[560px] items-center gap-2">
            <Notice className="flex-1 bg-surface-3! shadow-xl">{error}</Notice>
            <button
              aria-label="Fechar aviso"
              className={iconButtonClass("bg-surface-3!")}
              onClick={() => setError(null)}
              type="button"
            >
              <X strokeWidth={1.75} />
            </button>
          </div>
        ) : null}
        {rest ? (
          <div className="pointer-events-auto mx-auto mb-2 max-w-[560px] lg:mb-0 lg:max-w-[360px]">
            <RestTimer onChange={setRest} rest={rest} />
          </div>
        ) : null}
        <div className="mx-auto flex max-w-[560px] items-center gap-2 lg:hidden">
          <button
            className={buttonClass({
              className: "min-w-0 flex-1",
              size: "lg",
            })}
            disabled={!parsedDraft || isAdding}
            onClick={() => addSet(true)}
            type="button"
          >
            {parsedDraft ? (
              <>
                <Check strokeWidth={2.5} />
                Concluir {formatLoadKg(parsedDraft.loadKg)} × {parsedDraft.reps}
              </>
            ) : (
              "Informe carga e repetições"
            )}
          </button>
          <button
            aria-label={isLastExercise ? "Finalizar treino" : "Próximo exercício"}
            className={iconButtonClass("size-14!")}
            onClick={() =>
              isLastExercise
                ? setOpenDialog("finish")
                : selectExercise(currentIndex + 1)
            }
            type="button"
          >
            {isLastExercise ? <Flag strokeWidth={1.75} /> : <ChevronRight />}
          </button>
        </div>
      </div>

      <Dialog
        onClose={() => setOpenSetId(null)}
        open={Boolean(openSet)}
        title={`Série ${
          exercise.sets.findIndex((set) => set.id === openSetId) + 1
        }`}
      >
        {openSet ? (
          <>
            <SetTypeGrid
              onChange={(type) => {
                setOpenSetId(null);

                if (type !== openSet.type) {
                  patchSet(openSet.id, { type });
                }
              }}
              value={openSet.type}
            />
            <button
              className={buttonClass({
                className: "mt-4 w-full",
                size: "lg",
                variant: "danger",
              })}
              onClick={() => removeSet(openSet.id)}
              type="button"
            >
              <Trash2 strokeWidth={1.75} />
              Remover série
            </button>
          </>
        ) : null}
      </Dialog>

      <ConfirmDialog
        cancelLabel="Continuar treinando"
        confirmLabel={isLeaving ? "Finalizando..." : "Finalizar treino"}
        isPending={isLeaving}
        onClose={() => setOpenDialog(null)}
        onConfirm={() => leave("finish")}
        open={openDialog === "finish"}
        title={hasAnySet ? "Finalizar o treino?" : "Nenhuma série registrada"}
        tone="primary"
      >
        {hasAnySet ? (
          <>
            <p>
              {session.summary.validSetCount}{" "}
              {session.summary.validSetCount === 1
                ? "série válida"
                : "séries válidas"}{" "}
              e {formatCompactVolumeKg(session.summary.volumeKg)} de volume.
            </p>
            {pendingSets > 0 ? (
              <p className="mt-2">
                {pendingSets === 1
                  ? "1 série não foi marcada como concluída e não vai contar."
                  : `${pendingSets} séries não foram marcadas como concluídas e não vão contar.`}
              </p>
            ) : null}
            {emptyExercises > 0 ? (
              <p className="mt-2">
                {emptyExercises === 1
                  ? "1 exercício ficou sem séries."
                  : `${emptyExercises} exercícios ficaram sem séries.`}
              </p>
            ) : null}
          </>
        ) : (
          "Se finalizar agora, a sessão entra vazia no histórico. Para descartar, volte e toque em cancelar treino."
        )}
      </ConfirmDialog>

      <ConfirmDialog
        cancelLabel="Continuar treinando"
        confirmLabel={isLeaving ? "Cancelando..." : "Cancelar treino"}
        isPending={isLeaving}
        onClose={() => setOpenDialog(null)}
        onConfirm={() => leave("cancel")}
        open={openDialog === "cancel"}
        title="Cancelar o treino?"
      >
        As séries desta sessão não entram no histórico nem nos recordes.
      </ConfirmDialog>
    </div>
  );
}
