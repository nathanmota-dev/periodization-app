"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { parseApiResponse, type ParsedApiError } from "@/app/client-api";
import { AppIcon, MobileShell, SurfaceCard } from "@/app/components/mobile-ui";

import type { ListExercisesResponseDto } from "@/lib/exercises/dtos";
import type {
  CreateWorkoutTemplatePayloadDto,
  WorkoutTemplateDto,
  WorkoutTemplateResponseDto,
} from "@/lib/workouts/dtos";

type TemplateFormMode = "create" | "edit";

type TemplateFormExercise = {
  id?: string;
  exerciseId: string;
  exerciseName: string;
  muscleGroup: string;
  equipment: string;
  plannedSets: string;
  repMin: string;
  repMax: string;
  restSeconds: string;
  note: string;
};

type WorkoutTemplateFormProps = {
  mode: TemplateFormMode;
  template?: WorkoutTemplateDto;
  backHref: string;
};

function toFormExercises(
  template?: WorkoutTemplateDto,
): TemplateFormExercise[] {
  if (!template) {
    return [];
  }

  return template.exercises.map((exercise) => ({
    id: exercise.id,
    exerciseId: exercise.exerciseId,
    exerciseName: exercise.exerciseName,
    muscleGroup: "",
    equipment: "",
    plannedSets: String(exercise.plannedSets),
    repMin: String(exercise.targetRepRange.min),
    repMax: String(exercise.targetRepRange.max),
    restSeconds: String(exercise.restSeconds),
    note: exercise.note ?? "",
  }));
}

function toPayload(params: {
  name: string;
  focus: string;
  estimatedDurationMinutes: string;
  exercises: TemplateFormExercise[];
}): CreateWorkoutTemplatePayloadDto {
  const estimatedDurationMinutes = params.estimatedDurationMinutes.trim();

  return {
    name: params.name.trim(),
    focus: params.focus.trim(),
    estimatedDurationMinutes: estimatedDurationMinutes
      ? Number(estimatedDurationMinutes)
      : undefined,
    exercises: params.exercises.map((exercise, index) => ({
      exerciseId: exercise.exerciseId,
      order: index,
      plannedSets: Number(exercise.plannedSets),
      targetRepRange: {
        min: Number(exercise.repMin),
        max: Number(exercise.repMax),
      },
      restSeconds: Number(exercise.restSeconds),
      note: exercise.note.trim() || undefined,
    })),
  };
}

export function WorkoutTemplateForm({
  mode,
  template,
  backHref,
}: WorkoutTemplateFormProps) {
  const formId = "workout-template-form";
  const router = useRouter();
  const [name, setName] = useState(template?.name ?? "");
  const [focus, setFocus] = useState(template?.focus ?? "");
  const [estimatedDurationMinutes, setEstimatedDurationMinutes] = useState(
    template ? String(template.estimatedDurationMinutes) : "",
  );
  const [exercises, setExercises] = useState<TemplateFormExercise[]>(
    toFormExercises(template),
  );
  const [query, setQuery] = useState("");
  const [searchResults, setSearchResults] = useState<
    ListExercisesResponseDto["exercises"]
  >([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const searchQuery = query.trim();

    if (!searchQuery) {
      return;
    }

    let isActive = true;
    const timer = window.setTimeout(async () => {
      setIsSearching(true);

      try {
        const response = await fetch(
          `/api/exercises?q=${encodeURIComponent(searchQuery)}`,
        );
        const result =
          await parseApiResponse<ListExercisesResponseDto>(response);

        if (!isActive) {
          return;
        }

        setSearchResults(result.exercises.slice(0, 8));
      } catch {
        if (isActive) {
          setSearchResults([]);
        }
      } finally {
        if (isActive) {
          setIsSearching(false);
        }
      }
    }, 250);

    return () => {
      isActive = false;
      window.clearTimeout(timer);
    };
  }, [query]);

  function updateExercise(
    index: number,
    key: keyof TemplateFormExercise,
    value: string,
  ) {
    setExercises((current) =>
      current.map((exercise, exerciseIndex) =>
        exerciseIndex === index
          ? {
              ...exercise,
              [key]: value,
            }
          : exercise,
      ),
    );
  }

  function addExercise(
    exercise: ListExercisesResponseDto["exercises"][number],
  ) {
    if (exercises.some((current) => current.exerciseId === exercise.id)) {
      setError("Este exercicio ja esta no template.");
      return;
    }

    setExercises((current) => [
      ...current,
      {
        exerciseId: exercise.id,
        exerciseName: exercise.name,
        muscleGroup: exercise.muscleGroup,
        equipment: exercise.equipment,
        plannedSets: "3",
        repMin: "8",
        repMax: "12",
        restSeconds: "90",
        note: "",
      },
    ]);
    setQuery("");
    setSearchResults([]);
    setError(null);
  }

  function removeExercise(index: number) {
    setExercises((current) =>
      current.filter((_, exerciseIndex) => exerciseIndex !== index),
    );
  }

  function moveExercise(index: number, direction: -1 | 1) {
    const targetIndex = index + direction;

    if (targetIndex < 0 || targetIndex >= exercises.length) {
      return;
    }

    setExercises((current) => {
      const next = [...current];
      const [item] = next.splice(index, 1);

      next.splice(targetIndex, 0, item!);

      return next;
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSaving) {
      return;
    }

    setIsSaving(true);
    setError(null);

    try {
      const payload = toPayload({
        name,
        focus,
        estimatedDurationMinutes,
        exercises,
      });
      const response = await fetch(
        mode === "create"
          ? "/api/workout-templates"
          : `/api/workout-templates/${template?.id}`,
        {
          method: mode === "create" ? "POST" : "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...payload,
            exercises: exercises.map((exercise, index) => ({
              id: exercise.id,
              exerciseId: exercise.exerciseId,
              order: index,
              plannedSets: Number(exercise.plannedSets),
              targetRepRange: {
                min: Number(exercise.repMin),
                max: Number(exercise.repMax),
              },
              restSeconds: Number(exercise.restSeconds),
              note: exercise.note.trim() || undefined,
            })),
          }),
        },
      );
      const result = await parseApiResponse<WorkoutTemplateResponseDto>(
        response,
      );

      router.push(`/workouts/${result.template.id}`);
      router.refresh();
    } catch (submitError) {
      setError((submitError as ParsedApiError).message);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <MobileShell activeNav="workouts">
      <form className="px-4 pb-44 pt-5 lg:mx-auto lg:max-w-[1180px] lg:px-10 lg:pb-36 lg:pt-10" id={formId} onSubmit={handleSubmit}>
        <header className="flex items-center gap-3">
          <Link
            className="grid h-9 w-9 place-items-center rounded-full bg-[#26272d] text-[#aeb6c7]"
            href={backHref}
          >
            <AppIcon className="h-5 w-5" name="back" />
          </Link>
          <div>
            <h1 className="text-[24px] font-black leading-7 tracking-[-0.06em]">
              {mode === "create" ? "Criar Treino" : "Editar Treino"}
            </h1>
            <p className="text-sm text-[#aeb6c7]">
              Template real conectado ao backend.
            </p>
          </div>
        </header>

        <div className="lg:grid lg:grid-cols-[360px_minmax(0,1fr)] lg:items-start lg:gap-6">
        <SurfaceCard className="mt-5 px-4 py-4 lg:mt-0">
          <label className="block text-xs font-black uppercase tracking-wide text-[#aeb6c7]">
            Nome do treino
          </label>
          <input
            className="mt-2 h-12 w-full rounded-lg border border-[#30323a] bg-[#07080b] px-3 text-[18px] font-black uppercase outline-none focus:border-white"
            onChange={(event) => setName(event.target.value)}
            required
            value={name}
          />

          <label className="mt-4 block text-xs font-black uppercase tracking-wide text-[#aeb6c7]">
            Foco
          </label>
          <input
            className="mt-2 h-12 w-full rounded-lg border border-[#30323a] bg-[#07080b] px-3 text-[15px] font-semibold text-[#d9deea] outline-none focus:border-white"
            onChange={(event) => setFocus(event.target.value)}
            required
            value={focus}
          />

          <label className="mt-4 block text-xs font-black uppercase tracking-wide text-[#aeb6c7]">
            Duracao estimada
          </label>
          <input
            className="mt-2 h-12 w-full rounded-lg border border-[#30323a] bg-[#07080b] px-3 text-[15px] font-semibold text-[#d9deea] outline-none focus:border-white"
            inputMode="numeric"
            min="1"
            onChange={(event) => setEstimatedDurationMinutes(event.target.value)}
            placeholder="Ex.: 65"
            type="number"
            value={estimatedDurationMinutes}
          />
        </SurfaceCard>

        <section className="mt-6 lg:mt-0">
          <div className="flex items-center justify-between">
            <h2 className="text-[20px] font-black tracking-[-0.04em]">
              Exercicios
            </h2>
            <span className="text-xs font-black uppercase text-[#aeb6c7]">
              {exercises.length}
            </span>
          </div>

          <SurfaceCard className="mt-4 px-4 py-4">
            <label className="block text-xs font-black uppercase tracking-wide text-[#aeb6c7]">
              Buscar exercicio
            </label>
            <div className="mt-2 flex h-11 items-center gap-3 rounded-md border border-[#30323a] bg-[#07080b] px-3 text-[#aeb6c7]">
              <AppIcon className="h-5 w-5 shrink-0" name="search" />
              <input
                className="min-w-0 flex-1 bg-transparent text-[15px] text-white outline-none placeholder:text-[#6f7584]"
                onChange={(event) => {
                  const nextQuery = event.target.value;

                  setQuery(nextQuery);

                  if (!nextQuery.trim()) {
                    setSearchResults([]);
                    setIsSearching(false);
                  }
                }}
                placeholder="Digite para adicionar..."
                type="search"
                value={query}
              />
            </div>

            {query.trim() ? (
              <div className="mt-3 space-y-2">
                {isSearching ? (
                  <p className="text-sm font-semibold text-[#aeb6c7]">
                    Buscando exercicios...
                  </p>
                ) : searchResults.length > 0 ? (
                  searchResults.map((exercise) => (
                    <button
                      className="flex w-full items-center justify-between rounded-lg border border-[#24262d] bg-[#0b0c10] px-3 py-3 text-left"
                      key={exercise.id}
                      onClick={() => addExercise(exercise)}
                      type="button"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-black">
                          {exercise.name}
                        </p>
                        <p className="mt-1 text-xs text-[#aeb6c7]">
                          {exercise.muscleGroup} • {exercise.equipment}
                        </p>
                      </div>
                      <span className="rounded bg-[#24262d] px-2 py-1 text-[10px] font-black uppercase text-[#b8bfce]">
                        Adicionar
                      </span>
                    </button>
                  ))
                ) : (
                  <p className="text-sm font-semibold text-[#aeb6c7]">
                    Nenhum exercicio encontrado.
                  </p>
                )}
              </div>
            ) : null}
          </SurfaceCard>

          <div className="mt-4 space-y-3">
            {exercises.length > 0 ? (
              exercises.map((exercise, index) => (
                <SurfaceCard className="px-3 py-3" key={exercise.id ?? exercise.exerciseId}>
                  <div className="flex items-start gap-3">
                    <div className="grid h-10 w-10 shrink-0 place-items-center rounded bg-[#24262d] text-sm font-black">
                      {index + 1}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="truncate text-[16px] font-black">
                            {exercise.exerciseName}
                          </h3>
                          {[exercise.muscleGroup, exercise.equipment]
                            .filter(Boolean)
                            .join(" • ") ? (
                            <p className="mt-1 text-[12px] text-[#aeb6c7]">
                              {[exercise.muscleGroup, exercise.equipment]
                                .filter(Boolean)
                                .join(" • ")}
                            </p>
                          ) : null}
                        </div>
                        <div className="flex gap-2">
                          <button
                            className="rounded bg-[#24262d] px-2 py-1 text-[10px] font-black uppercase text-[#b8bfce] disabled:opacity-50"
                            disabled={index === 0}
                            onClick={() => moveExercise(index, -1)}
                            type="button"
                          >
                            Subir
                          </button>
                          <button
                            className="rounded bg-[#24262d] px-2 py-1 text-[10px] font-black uppercase text-[#b8bfce] disabled:opacity-50"
                            disabled={index === exercises.length - 1}
                            onClick={() => moveExercise(index, 1)}
                            type="button"
                          >
                            Descer
                          </button>
                        </div>
                      </div>

                      <div className="mt-3 grid grid-cols-3 gap-2">
                        {[
                          ["Series", "plannedSets"],
                          ["Rep min", "repMin"],
                          ["Rep max", "repMax"],
                        ].map(([label, key]) => (
                          <label className="grid gap-1" key={key}>
                            <span className="text-[10px] font-black uppercase text-[#aeb6c7]">
                              {label}
                            </span>
                            <input
                              className="h-10 min-w-0 rounded border border-[#30323a] bg-[#07080b] px-2 text-sm font-semibold outline-none focus:border-white"
                              inputMode="numeric"
                              min="0"
                              onChange={(event) =>
                                updateExercise(
                                  index,
                                  key as keyof TemplateFormExercise,
                                  event.target.value,
                                )
                              }
                              type="number"
                              value={
                                exercise[key as keyof TemplateFormExercise] as string
                              }
                            />
                          </label>
                        ))}
                      </div>

                      <div className="mt-3 grid grid-cols-[1fr_auto] gap-2">
                        <label className="grid gap-1">
                          <span className="text-[10px] font-black uppercase text-[#aeb6c7]">
                            Descanso
                          </span>
                          <input
                            className="h-10 rounded border border-[#30323a] bg-[#07080b] px-2 text-sm font-semibold outline-none focus:border-white"
                            inputMode="numeric"
                            min="0"
                            onChange={(event) =>
                              updateExercise(index, "restSeconds", event.target.value)
                            }
                            type="number"
                            value={exercise.restSeconds}
                          />
                        </label>
                        <button
                          className="mt-auto h-10 rounded border border-[#5d2f35] bg-[#241115] px-3 text-[10px] font-black uppercase text-[#ff9aa5]"
                          onClick={() => removeExercise(index)}
                          type="button"
                        >
                          Remover
                        </button>
                      </div>

                      <label className="mt-3 grid gap-1">
                        <span className="text-[10px] font-black uppercase text-[#aeb6c7]">
                          Nota
                        </span>
                        <textarea
                          className="min-h-20 rounded border border-[#30323a] bg-[#07080b] px-3 py-2 text-sm font-semibold outline-none focus:border-white"
                          onChange={(event: ChangeEvent<HTMLTextAreaElement>) =>
                            updateExercise(index, "note", event.target.value)
                          }
                          value={exercise.note}
                        />
                      </label>
                    </div>
                  </div>
                </SurfaceCard>
              ))
            ) : (
              <SurfaceCard className="px-4 py-5 text-center">
                <p className="text-sm font-semibold text-[#aeb6c7]">
                  Adicione pelo menos um exercicio para salvar o template.
                </p>
              </SurfaceCard>
            )}
          </div>
        </section>
        </div>

        {error ? (
          <p className="mt-4 rounded border border-[#5d2f35] bg-[#241115] px-3 py-2 text-sm font-semibold text-[#ff9aa5]">
            {error}
          </p>
        ) : null}
      </form>

      <div className="desktop-action-bar fixed bottom-[74px] left-1/2 z-40 w-full max-w-[390px] -translate-x-1/2 bg-[#07080b] px-4 pb-2 pt-3 lg:sticky lg:bottom-0 lg:left-auto lg:mx-auto lg:max-w-[1180px] lg:translate-x-0 lg:bg-[#07080b] lg:px-10 lg:pb-5 lg:pt-4">
        <button
          className="flex h-[53px] w-full items-center justify-center gap-3 rounded bg-[#35bd91] text-[15px] font-black uppercase text-[#071018] disabled:opacity-60"
          disabled={isSaving || exercises.length === 0}
          form={formId}
          type="submit"
        >
          <AppIcon className="h-5 w-5" name="check" strokeWidth={3} />
          {isSaving
            ? "Salvando..."
            : mode === "create"
              ? "Salvar Template"
              : "Salvar Alteracoes"}
        </button>
      </div>
    </MobileShell>
  );
}
