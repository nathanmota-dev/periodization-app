"use client";

import { ChevronDown, ChevronUp, Plus, Search, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";

import { parseApiResponse, toUserMessage } from "@/app/client-api";
import { AppShell } from "@/app/components/app-shell";
import { MuscleThumb } from "@/app/components/body-map";
import { PlateChip } from "@/app/components/plate";
import {
  buttonClass,
  Card,
  EmptyState,
  Field,
  fieldClass,
  iconButtonClass,
  Notice,
  PageHeader,
} from "@/app/components/ui";
import { displayTerm, plateLabels, workoutPlate } from "@/app/plates";
import type { ListExercisesResponseDto } from "@/lib/exercises/dtos";
import type {
  WorkoutTemplateDto,
  WorkoutTemplateResponseDto,
} from "@/lib/workouts/dtos";

import { CreateExerciseDialog } from "./create-exercise-dialog";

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
    muscleGroup: exercise.muscleGroup ?? "",
    equipment: exercise.equipment ?? "",
    plannedSets: String(exercise.plannedSets),
    repMin: String(exercise.targetRepRange.min),
    repMax: String(exercise.targetRepRange.max),
    restSeconds: String(exercise.restSeconds),
    note: exercise.note ?? "",
  }));
}

function isIntegerBetween(value: string, min: number, max: number) {
  const parsed = Number(value);

  return (
    value.trim() !== "" &&
    Number.isInteger(parsed) &&
    parsed >= min &&
    parsed <= max
  );
}

/** Same limits as the API, explained in the user's words. */
function validateExercise(exercise: TemplateFormExercise) {
  if (!isIntegerBetween(exercise.plannedSets, 1, 20)) {
    return "As séries vão de 1 a 20.";
  }

  if (
    !isIntegerBetween(exercise.repMin, 1, 100) ||
    !isIntegerBetween(exercise.repMax, 1, 100)
  ) {
    return "As repetições vão de 1 a 100.";
  }

  if (Number(exercise.repMax) < Number(exercise.repMin)) {
    return "A repetição máxima precisa ser igual ou maior que a mínima.";
  }

  if (!isIntegerBetween(exercise.restSeconds, 0, 900)) {
    return "O descanso vai de 0 a 900 segundos.";
  }

  return null;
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
  const searchRef = useRef<HTMLDivElement>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [showErrors, setShowErrors] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const searchQuery = query.trim();

    if (!searchQuery) {
      return;
    }

    let isActive = true;
    const timer = window.setTimeout(async () => {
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
      setError(`${exercise.name} já está neste treino.`);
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

    const invalidIndex = exercises.findIndex((exercise) =>
      validateExercise(exercise),
    );
    const problem = !name.trim()
      ? { message: "Dê um nome ao treino.", target: "name" }
      : !focus.trim()
        ? { message: "Diga o foco do treino.", target: "focus" }
        : estimatedDurationMinutes.trim() &&
            !isIntegerBetween(estimatedDurationMinutes, 1, 480)
          ? { message: "A duração vai de 1 a 480 minutos.", target: "duration" }
          : invalidIndex >= 0
            ? {
                message: "Corrija o exercício marcado antes de salvar.",
                target: `exercise-${invalidIndex}`,
              }
            : null;

    if (problem) {
      setShowErrors(true);
      setError(problem.message);
      document
        .getElementById(`${formId}-${problem.target}`)
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    setIsSaving(true);
    setError(null);

    try {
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
            name: name.trim(),
            focus: focus.trim(),
            estimatedDurationMinutes: estimatedDurationMinutes.trim()
              ? Number(estimatedDurationMinutes)
              : undefined,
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
      const result =
        await parseApiResponse<WorkoutTemplateResponseDto>(response);

      router.push(`/workouts/${result.template.id}`);
      router.refresh();
    } catch (submitError) {
      setError(toUserMessage(submitError));
      setIsSaving(false);
    }
  }

  const searchQuery = query.trim();
  const plate = workoutPlate({ name, focus });
  const addedIds = new Set(exercises.map(({ exerciseId }) => exerciseId));

  return (
    <AppShell active="workouts" focus>
      <div data-plate={plate}>
        <PageHeader
          backHref={backHref}
          title={mode === "create" ? "Novo treino" : "Editar treino"}
        />

        <form
          className="mt-7 grid grid-cols-1 items-start gap-x-3 gap-y-8 lg:grid-cols-[340px_minmax(0,1fr)]"
          id={formId}
          noValidate
          onChange={() => setError(null)}
          onSubmit={handleSubmit}
        >
          <Card className="p-5 sm:p-6 lg:sticky lg:top-9">
            <div className="flex items-center gap-4">
              <PlateChip
                className="size-16! text-lg"
                color={plate}
                name={name || "?"}
              />
              <div className="min-w-0">
                <p className="truncate text-lg font-bold">
                  {name.trim() || "Sem nome"}
                </p>
                <p className="text-sm text-chalk-3">
                  {plateLabels[plate]}. A cor vem do nome e do foco.
                </p>
              </div>
            </div>

            <div className="mt-6 grid gap-5">
              <Field label="Nome">
                <input
                  className={fieldClass}
                  id={`${formId}-name`}
                  maxLength={120}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Lower A"
                  required
                  value={name}
                />
              </Field>
              <Field label="Foco">
                <input
                  className={fieldClass}
                  id={`${formId}-focus`}
                  maxLength={120}
                  onChange={(event) => setFocus(event.target.value)}
                  placeholder="Quadríceps e panturrilha"
                  required
                  value={focus}
                />
              </Field>
              <Field
                hint={mode === "create" ? "Opcional" : undefined}
                label="Duração em minutos"
              >
                <input
                  className={fieldClass}
                  id={`${formId}-duration`}
                  inputMode="numeric"
                  max="480"
                  min="1"
                  onChange={(event) =>
                    setEstimatedDurationMinutes(event.target.value)
                  }
                  placeholder="60"
                  type="number"
                  value={estimatedDurationMinutes}
                />
              </Field>
            </div>
          </Card>

          <section className="min-w-0">
            <div className="relative scroll-mt-4" ref={searchRef}>
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-5 size-5 -translate-y-1/2 text-chalk-3"
                strokeWidth={1.75}
              />
              <input
                aria-label="Buscar exercício para adicionar"
                className={`${fieldClass} h-14! rounded-full! pr-5 pl-13`}
                onChange={(event) => {
                  const nextQuery = event.target.value;

                  setQuery(nextQuery);
                  setIsSearching(Boolean(nextQuery.trim()));
                  setSearchResults([]);
                }}
                onFocus={() => {
                  // Leaves room for the results above the fixed button.
                  if (window.innerWidth < 1024) {
                    searchRef.current?.scrollIntoView({
                      behavior: "smooth",
                      block: "start",
                    });
                  }
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                  }
                }}
                placeholder="Buscar exercício para adicionar"
                type="search"
                value={query}
              />
            </div>

            {searchQuery ? (
              <Card className="mt-2 p-2">
                {isSearching ? (
                  <p className="px-3 py-4 text-chalk-3" role="status">
                    Buscando...
                  </p>
                ) : (
                  <>
                    {searchResults.length > 0 ? (
                      <ul>
                        {searchResults.map((exercise) => {
                          const isAdded = addedIds.has(exercise.id);

                          return (
                            <li key={exercise.id}>
                              <button
                                className="flex w-full items-center gap-4 rounded-tile p-2 text-left transition-colors hover:bg-surface-2 disabled:opacity-50"
                                disabled={isAdded}
                                onClick={() => addExercise(exercise)}
                                type="button"
                              >
                                <MuscleThumb
                                  className="size-12!"
                                  muscleGroup={exercise.muscleGroup}
                                />
                                <span className="min-w-0 flex-1">
                                  <span className="line-clamp-2 leading-snug font-bold">
                                    {exercise.name}
                                  </span>
                                  <span className="block truncate text-[13px] text-chalk-3">
                                    {isAdded
                                      ? "Já está no treino"
                                      : `${displayTerm(exercise.muscleGroup)}, ${displayTerm(exercise.equipment).toLowerCase()}`}
                                  </span>
                                </span>
                                {isAdded ? null : (
                                  <Plus
                                    aria-hidden="true"
                                    className="mr-2 size-5 shrink-0 text-chalk-2"
                                  />
                                )}
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    ) : (
                      <p className="px-3 pt-4 pb-3 text-chalk-2">
                        Nenhum exercício com esse nome.
                      </p>
                    )}
                    <button
                      className={buttonClass({
                        className: "mt-1 w-full whitespace-normal!",
                        variant: "secondary",
                      })}
                      onClick={() => setIsCreating(true)}
                      type="button"
                    >
                      <Plus strokeWidth={2} />
                      <span className="truncate">Criar “{searchQuery}”</span>
                    </button>
                  </>
                )}
              </Card>
            ) : null}

            {exercises.length > 0 ? (
              <ol className="mt-4 grid gap-3">
                {exercises.map((exercise, index) => {
                  const exerciseError = showErrors
                    ? validateExercise(exercise)
                    : null;

                  return (
                    <li
                      id={`${formId}-exercise-${index}`}
                      key={exercise.id ?? exercise.exerciseId}
                    >
                      <Card className="p-4 sm:p-5">
                        <div className="flex items-center gap-3 sm:gap-4">
                          <MuscleThumb muscleGroup={exercise.muscleGroup} />
                          <div className="min-w-0 flex-1">
                            <h3 className="leading-snug font-bold">
                              {exercise.exerciseName}
                            </h3>
                            {exercise.muscleGroup ? (
                              <p className="text-[13px] text-chalk-3">
                                {displayTerm(exercise.muscleGroup)},{" "}
                                {displayTerm(exercise.equipment).toLowerCase()}
                              </p>
                            ) : null}
                          </div>
                          <div className="flex shrink-0">
                            <button
                              aria-label={`Subir ${exercise.exerciseName}`}
                              className={iconButtonClass("bg-transparent! max-sm:w-10")}
                              disabled={index === 0}
                              onClick={() => moveExercise(index, -1)}
                              type="button"
                            >
                              <ChevronUp />
                            </button>
                            <button
                              aria-label={`Descer ${exercise.exerciseName}`}
                              className={iconButtonClass("bg-transparent! max-sm:w-10")}
                              disabled={index === exercises.length - 1}
                              onClick={() => moveExercise(index, 1)}
                              type="button"
                            >
                              <ChevronDown />
                            </button>
                          </div>
                        </div>

                        <div className="mt-4 grid grid-cols-4 gap-2 sm:gap-3">
                          {(
                            [
                              ["Séries", "plannedSets", 1, 20],
                              ["Rep. mín.", "repMin", 1, 100],
                              ["Rep. máx.", "repMax", 1, 100],
                              ["Pausa (s)", "restSeconds", 0, 900],
                            ] as const
                          ).map(([label, key, min, max]) => (
                            <Field key={key} label={label}>
                              <input
                                className={`${fieldClass} px-1! text-center font-bold! tabular-nums`}
                                inputMode="numeric"
                                max={max}
                                min={min}
                                onChange={(event) =>
                                  updateExercise(index, key, event.target.value)
                                }
                                onFocus={(event) => event.target.select()}
                                required
                                type="number"
                                value={exercise[key]}
                              />
                            </Field>
                          ))}
                        </div>

                        <div className="mt-3 flex items-end gap-2">
                          <Field
                            className="flex-1"
                            hint="Opcional"
                            label="Nota"
                          >
                            <input
                              className={fieldClass}
                              maxLength={500}
                              onChange={(event) =>
                                updateExercise(index, "note", event.target.value)
                              }
                              placeholder="Cadência, pegada, ajuste da máquina"
                              value={exercise.note}
                            />
                          </Field>
                          <button
                            aria-label={`Remover ${exercise.exerciseName}`}
                            className={iconButtonClass()}
                            onClick={() => removeExercise(index)}
                            type="button"
                          >
                            <Trash2 strokeWidth={1.75} />
                          </button>
                        </div>
                        {exerciseError ? (
                          <Notice className="mt-3">{exerciseError}</Notice>
                        ) : null}
                      </Card>
                    </li>
                  );
                })}
              </ol>
            ) : searchQuery ? null : (
              <EmptyState className="mt-4" title="Adicione os exercícios">
                Busque pelo nome, na ordem em que você treina. Se não achar,
                crie o seu.
              </EmptyState>
            )}
          </section>
        </form>

        <div className="fixed inset-x-0 bottom-0 z-40 bg-linear-to-t from-bg from-70% to-transparent px-5 pt-8 pb-[calc(1rem+env(safe-area-inset-bottom))] lg:sticky lg:mt-6 lg:px-0 lg:pb-8">
          <div className="mx-auto max-w-[560px] lg:mr-0 lg:max-w-none">
            {error ? <Notice className="mb-3">{error}</Notice> : null}
            <button
              className={buttonClass({
                className: "w-full lg:ml-auto lg:flex lg:w-auto",
                size: "lg",
              })}
              disabled={isSaving || exercises.length === 0}
              form={formId}
              type="submit"
            >
              {isSaving
                ? "Salvando..."
                : mode === "create"
                  ? "Criar treino"
                  : "Salvar alterações"}
            </button>
          </div>
        </div>

        <CreateExerciseDialog
          initialName={searchQuery}
          onClose={() => setIsCreating(false)}
          onCreated={(exercise) => {
            setIsCreating(false);
            addExercise(exercise);
          }}
          open={isCreating}
        />
      </div>
    </AppShell>
  );
}
