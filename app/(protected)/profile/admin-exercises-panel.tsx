"use client";

import { Search } from "lucide-react";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";

import { MuscleThumb } from "@/app/components/body-map";
import {
  buttonClass,
  Card,
  Field,
  fieldClass,
  Notice,
} from "@/app/components/ui";
import { displayTerm } from "@/app/plates";

import {
  archiveAdminExercise,
  createAdminExercise,
  listAdminExercises,
  updateAdminExercise,
} from "./admin-exercises-api";

import type {
  AdminExerciseDto,
  CreateAdminExercisePayloadDto,
} from "@/lib/admin/dtos";

type FiltersState = {
  q: string;
  muscleGroup: string;
  equipment: string;
  includeArchived: boolean;
};

type FormState = {
  id: string | null;
  name: string;
  muscleGroup: string;
  equipment: string;
  movementPattern: string;
};

const emptyFilters: FiltersState = {
  q: "",
  muscleGroup: "",
  equipment: "",
  includeArchived: false,
};

const emptyForm: FormState = {
  id: null,
  name: "",
  muscleGroup: "",
  equipment: "",
  movementPattern: "",
};

function errorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : "Não foi possível completar a ação.";
}

function toPayload(form: FormState): CreateAdminExercisePayloadDto {
  const movementPattern = form.movementPattern.trim();

  return {
    name: form.name.trim(),
    muscleGroup: form.muscleGroup.trim(),
    equipment: form.equipment.trim(),
    movementPattern: movementPattern || undefined,
  };
}

function formatArchivedAt(archivedAt?: string) {
  if (!archivedAt) {
    return null;
  }

  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
  }).format(new Date(archivedAt));
}

export function AdminExercisesPanel() {
  const [filters, setFilters] = useState<FiltersState>(emptyFilters);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [exercises, setExercises] = useState<AdminExerciseDto[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [actionExerciseId, setActionExerciseId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const formRef = useRef<HTMLDivElement>(null);

  const isEditing = Boolean(form.id);
  const canSubmit = Boolean(
    form.name.trim() && form.muscleGroup.trim() && form.equipment.trim(),
  );

  const query = useMemo(
    () => ({
      q: filters.q.trim() || undefined,
      muscleGroup: filters.muscleGroup.trim() || undefined,
      equipment: filters.equipment.trim() || undefined,
      includeArchived: filters.includeArchived || undefined,
    }),
    [filters],
  );

  const refreshExercises = useCallback(async () => {
    setIsLoading(true);

    try {
      const response = await listAdminExercises(query);

      setExercises(response.exercises);
      setError(null);
    } catch (loadError) {
      setError(errorMessage(loadError));
    } finally {
      setIsLoading(false);
    }
  }, [query]);

  useEffect(() => {
    let isActive = true;

    async function loadInitialExercises() {
      try {
        const response = await listAdminExercises(query);

        if (!isActive) {
          return;
        }

        setExercises(response.exercises);
        setError(null);
      } catch (loadError) {
        if (!isActive) {
          return;
        }

        setError(errorMessage(loadError));
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    void loadInitialExercises();

    return () => {
      isActive = false;
    };
  }, [query]);

  function updateForm<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function updateFilters<K extends keyof FiltersState>(
    key: K,
    value: FiltersState[K],
  ) {
    setIsLoading(true);
    setNotice(null);
    setFilters((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!canSubmit || isSaving) {
      return;
    }

    setIsSaving(true);
    setError(null);
    setNotice(null);

    try {
      const payload = toPayload(form);

      if (form.id) {
        await updateAdminExercise(form.id, payload);
        setNotice("Exercício atualizado.");
      } else {
        await createAdminExercise(payload);
        setNotice("Exercício criado.");
      }

      setForm(emptyForm);
      await refreshExercises();
    } catch (submitError) {
      setError(errorMessage(submitError));
    } finally {
      setIsSaving(false);
    }
  }

  async function handleArchive(exercise: AdminExerciseDto) {
    setActionExerciseId(exercise.id);
    setError(null);
    setNotice(null);

    try {
      await archiveAdminExercise(exercise.id);
      setNotice("Exercício arquivado.");
      await refreshExercises();
    } catch (archiveError) {
      setError(errorMessage(archiveError));
    } finally {
      setActionExerciseId(null);
    }
  }

  async function handleRestore(exercise: AdminExerciseDto) {
    setActionExerciseId(exercise.id);
    setError(null);
    setNotice(null);

    try {
      await updateAdminExercise(exercise.id, { archived: false });
      setNotice("Exercício restaurado.");
      await refreshExercises();
    } catch (restoreError) {
      setError(errorMessage(restoreError));
    } finally {
      setActionExerciseId(null);
    }
  }

  function startEditing(exercise: AdminExerciseDto) {
    setForm({
      id: exercise.id,
      name: exercise.name,
      muscleGroup: exercise.muscleGroup,
      equipment: exercise.equipment,
      movementPattern: exercise.movementPattern ?? "",
    });
    setNotice(null);
    setError(null);
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <section className="mt-12">
      <h2 className="type-heading">Exercícios globais</h2>
      <p className="mt-1 text-chalk-2">
        Aparecem na biblioteca de todos os usuários.
      </p>

      <div className="mt-5 grid grid-cols-1 items-start gap-3 lg:grid-cols-[340px_minmax(0,1fr)]">
        <Card className="p-5 sm:p-6 lg:sticky lg:top-9" ref={formRef}>
          <form onSubmit={handleSubmit}>
            <h3 className="font-bold">
              {isEditing ? "Editar exercício" : "Novo exercício"}
            </h3>
            <div className="mt-5 grid gap-4">
              <Field label="Nome">
                <input
                  className={fieldClass}
                  maxLength={120}
                  onChange={(event) => updateForm("name", event.target.value)}
                  required
                  value={form.name}
                />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Grupo muscular">
                  <input
                    className={fieldClass}
                    maxLength={120}
                    onChange={(event) =>
                      updateForm("muscleGroup", event.target.value)
                    }
                    required
                    value={form.muscleGroup}
                  />
                </Field>
                <Field label="Equipamento">
                  <input
                    className={fieldClass}
                    maxLength={120}
                    onChange={(event) =>
                      updateForm("equipment", event.target.value)
                    }
                    required
                    value={form.equipment}
                  />
                </Field>
              </div>
              <Field hint="Opcional" label="Padrão de movimento">
                <input
                  className={fieldClass}
                  maxLength={120}
                  onChange={(event) =>
                    updateForm("movementPattern", event.target.value)
                  }
                  value={form.movementPattern}
                />
              </Field>
            </div>

            <button
              className={buttonClass({ className: "mt-5 w-full" })}
              disabled={!canSubmit || isSaving}
              type="submit"
            >
              {isSaving
                ? "Salvando..."
                : isEditing
                  ? "Salvar edição"
                  : "Criar exercício"}
            </button>
            {isEditing ? (
              <button
                className={buttonClass({
                  className: "mt-2 w-full",
                  variant: "ghost",
                })}
                onClick={() => setForm(emptyForm)}
                type="button"
              >
                Descartar edição
              </button>
            ) : null}
            {error ? <Notice className="mt-3">{error}</Notice> : null}
            {notice ? (
              <Notice className="mt-3" tone="success">
                {notice}
              </Notice>
            ) : null}
          </form>
        </Card>

        <div className="min-w-0">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]">
            <div className="relative col-span-2 sm:col-span-1">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-chalk-3"
                strokeWidth={1.75}
              />
              <input
                aria-label="Buscar por nome"
                className={`${fieldClass} pl-12`}
                onChange={(event) => updateFilters("q", event.target.value)}
                placeholder="Buscar"
                type="search"
                value={filters.q}
              />
            </div>
            <input
              aria-label="Filtrar por grupo muscular"
              className={fieldClass}
              onChange={(event) =>
                updateFilters("muscleGroup", event.target.value)
              }
              placeholder="Grupo"
              value={filters.muscleGroup}
            />
            <input
              aria-label="Filtrar por equipamento"
              className={fieldClass}
              onChange={(event) =>
                updateFilters("equipment", event.target.value)
              }
              placeholder="Equipamento"
              value={filters.equipment}
            />
          </div>
          <label className="mt-2 flex min-h-12 w-fit cursor-pointer items-center gap-3 text-sm font-semibold text-chalk-2">
            <input
              checked={filters.includeArchived}
              className="size-5 accent-chalk"
              onChange={(event) =>
                updateFilters("includeArchived", event.target.checked)
              }
              type="checkbox"
            />
            Mostrar arquivados
          </label>

          <Card
            aria-busy={isLoading}
            className={`mt-2 px-4 transition-opacity sm:px-5 ${
              isLoading && exercises.length > 0 ? "opacity-50" : ""
            }`}
          >
            {exercises.length === 0 ? (
              <p className="py-6 text-chalk-2">
                {isLoading
                  ? "Carregando exercícios..."
                  : "Nenhum exercício global encontrado."}
              </p>
            ) : (
              <ul className="divide-y divide-line">
                {exercises.map((exercise) => {
                  const isArchived = Boolean(exercise.archivedAt);
                  const archivedAt = formatArchivedAt(exercise.archivedAt);
                  const isActing = actionExerciseId === exercise.id;

                  return (
                    <li
                      className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3"
                      key={exercise.id}
                    >
                      <MuscleThumb
                        className={isArchived ? "opacity-40" : undefined}
                        muscleGroup={exercise.muscleGroup}
                      />
                      <div className="min-w-0 flex-1 basis-40">
                        <h3 className="leading-snug font-bold">
                          {exercise.name}
                        </h3>
                        <p className="text-[13px] text-chalk-3">
                          {displayTerm(exercise.muscleGroup)},{" "}
                          {displayTerm(exercise.equipment).toLowerCase()}
                          {isArchived
                            ? `. Arquivado em ${archivedAt}`
                            : ""}
                        </p>
                      </div>
                      <div className="flex gap-1 max-sm:w-full max-sm:pl-[72px]">
                        <button
                          className={buttonClass({
                            size: "sm",
                            variant: "secondary",
                          })}
                          disabled={isActing}
                          onClick={() => startEditing(exercise)}
                          type="button"
                        >
                          Editar
                        </button>
                        <button
                          className={buttonClass({
                            size: "sm",
                            variant: "ghost",
                          })}
                          disabled={isActing}
                          onClick={() =>
                            isArchived
                              ? void handleRestore(exercise)
                              : void handleArchive(exercise)
                          }
                          type="button"
                        >
                          {isActing
                            ? "Aguarde..."
                            : isArchived
                              ? "Restaurar"
                              : "Arquivar"}
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </section>
  );
}
