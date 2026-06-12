"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";

import {
  AppIcon,
  cn,
  MiniLabel,
  SurfaceCard,
} from "@/app/components/mobile-ui";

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
    : "Nao foi possivel completar a acao.";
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
        setNotice("Exercicio atualizado.");
      } else {
        await createAdminExercise(payload);
        setNotice("Exercicio criado.");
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
      setNotice("Exercicio arquivado.");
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
      setNotice("Exercicio restaurado.");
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
  }

  return (
    <section className="mt-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <MiniLabel className="text-[#35bd91]">Admin</MiniLabel>
          <h2 className="mt-1 text-[20px] font-black leading-6 tracking-[-0.04em]">
            Exercicios globais
          </h2>
        </div>
        <span className="rounded bg-[#173a2f] px-3 py-1 text-xs font-black uppercase text-[#66e4b0]">
          Admin
        </span>
      </div>

      <SurfaceCard className="mt-4 px-4 py-4">
        <form onSubmit={handleSubmit}>
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-[16px] font-black">
              {isEditing ? "Editar exercicio" : "Novo exercicio"}
            </h3>
            {isEditing ? (
              <button
                className="rounded bg-[#24262d] px-3 py-2 text-xs font-black uppercase text-[#b8bfce]"
                onClick={() => setForm(emptyForm)}
                type="button"
              >
                Cancelar
              </button>
            ) : null}
          </div>

          <div className="mt-4 grid gap-3">
            <label className="grid gap-2">
              <span className="text-xs font-black uppercase text-[#aeb6c7]">
                Nome
              </span>
              <input
                className="h-11 rounded border border-[#30323a] bg-[#07080b] px-3 text-[16px] font-semibold outline-none focus:border-[#2f7bff]"
                onChange={(event) => updateForm("name", event.target.value)}
                required
                value={form.name}
              />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="grid gap-2">
                <span className="text-xs font-black uppercase text-[#aeb6c7]">
                  Grupo
                </span>
                <input
                  className="h-11 min-w-0 rounded border border-[#30323a] bg-[#07080b] px-3 text-[16px] font-semibold outline-none focus:border-[#2f7bff]"
                  onChange={(event) =>
                    updateForm("muscleGroup", event.target.value)
                  }
                  required
                  value={form.muscleGroup}
                />
              </label>

              <label className="grid gap-2">
                <span className="text-xs font-black uppercase text-[#aeb6c7]">
                  Equip.
                </span>
                <input
                  className="h-11 min-w-0 rounded border border-[#30323a] bg-[#07080b] px-3 text-[16px] font-semibold outline-none focus:border-[#2f7bff]"
                  onChange={(event) =>
                    updateForm("equipment", event.target.value)
                  }
                  required
                  value={form.equipment}
                />
              </label>
            </div>

            <label className="grid gap-2">
              <span className="text-xs font-black uppercase text-[#aeb6c7]">
                Padrao
              </span>
              <input
                className="h-11 rounded border border-[#30323a] bg-[#07080b] px-3 text-[16px] font-semibold outline-none focus:border-[#2f7bff]"
                onChange={(event) =>
                  updateForm("movementPattern", event.target.value)
                }
                value={form.movementPattern}
              />
            </label>
          </div>

          <button
            className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded bg-[#35bd91] text-sm font-black uppercase text-[#071018] transition active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
            disabled={!canSubmit || isSaving}
            type="submit"
          >
            <AppIcon className="h-5 w-5" name={isEditing ? "check" : "plus"} />
            {isSaving
              ? "Salvando..."
              : isEditing
                ? "Salvar edicao"
                : "Criar exercicio"}
          </button>
        </form>
      </SurfaceCard>

      <SurfaceCard className="mt-4 px-4 py-4">
        <div className="flex h-11 items-center gap-3 rounded border border-[#30323a] bg-[#07080b] px-3 text-[#aeb6c7]">
          <AppIcon className="h-5 w-5 shrink-0" name="search" />
          <input
            className="min-w-0 flex-1 bg-transparent text-[16px] font-semibold text-white outline-none placeholder:text-[#626775]"
            onChange={(event) => updateFilters("q", event.target.value)}
            placeholder="Buscar"
            value={filters.q}
          />
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3">
          <input
            className="h-10 min-w-0 rounded border border-[#30323a] bg-[#07080b] px-3 text-[15px] font-semibold outline-none placeholder:text-[#626775] focus:border-[#2f7bff]"
            onChange={(event) =>
              updateFilters("muscleGroup", event.target.value)
            }
            placeholder="Grupo"
            value={filters.muscleGroup}
          />
          <input
            className="h-10 min-w-0 rounded border border-[#30323a] bg-[#07080b] px-3 text-[15px] font-semibold outline-none placeholder:text-[#626775] focus:border-[#2f7bff]"
            onChange={(event) =>
              updateFilters("equipment", event.target.value)
            }
            placeholder="Equipamento"
            value={filters.equipment}
          />
        </div>

        <label className="mt-3 flex min-h-10 items-center justify-between gap-3 rounded border border-[#24262d] bg-[#0b0c10] px-3 py-2">
          <span className="text-sm font-black">Mostrar arquivados</span>
          <input
            checked={filters.includeArchived}
            className="h-5 w-5 accent-[#35bd91]"
            onChange={(event) =>
              updateFilters("includeArchived", event.target.checked)
            }
            type="checkbox"
          />
        </label>
      </SurfaceCard>

      {error ? (
        <p className="mt-3 rounded border border-[#5d2f35] bg-[#241115] px-3 py-2 text-sm font-semibold text-[#ff9aa5]">
          {error}
        </p>
      ) : null}

      {notice ? (
        <p className="mt-3 rounded border border-[#225943] bg-[#0e211a] px-3 py-2 text-sm font-semibold text-[#8ef0be]">
          {notice}
        </p>
      ) : null}

      <div className="mt-4 overflow-hidden rounded-xl border border-[#282a31] bg-[#101116]">
        {isLoading ? (
          <div className="px-4 py-5 text-sm font-semibold text-[#aeb6c7]">
            Carregando exercicios...
          </div>
        ) : exercises.length === 0 ? (
          <div className="px-4 py-5 text-sm font-semibold text-[#aeb6c7]">
            Nenhum exercicio global encontrado.
          </div>
        ) : (
          exercises.map((exercise) => {
            const isArchived = Boolean(exercise.archivedAt);
            const archivedAt = formatArchivedAt(exercise.archivedAt);
            const isActing = actionExerciseId === exercise.id;

            return (
              <div
                className="border-b border-[#24262d] px-4 py-4 last:border-b-0"
                key={exercise.id}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="truncate text-[16px] font-black">
                      {exercise.name}
                    </h3>
                    <div className="mt-1 flex min-w-0 flex-wrap items-center gap-2 text-[12px] text-[#aeb6c7]">
                      <span className="truncate">{exercise.muscleGroup}</span>
                      <span className="text-[#555966]">•</span>
                      <span className="rounded bg-[#2a2c33] px-1.5 py-0.5 text-[10px] font-black uppercase text-[#b8bfce]">
                        {exercise.equipment}
                      </span>
                      {exercise.movementPattern ? (
                        <span className="truncate">
                          {exercise.movementPattern}
                        </span>
                      ) : null}
                    </div>
                  </div>

                  {isArchived ? (
                    <span className="shrink-0 rounded bg-[#3a2528] px-2 py-1 text-[10px] font-black uppercase text-[#ff9aa5]">
                      {archivedAt ? `Arquivado ${archivedAt}` : "Arquivado"}
                    </span>
                  ) : null}
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    className="rounded bg-[#24262d] px-3 py-2 text-xs font-black uppercase text-[#b8bfce] disabled:cursor-wait disabled:opacity-60"
                    disabled={isActing}
                    onClick={() => startEditing(exercise)}
                    type="button"
                  >
                    Editar
                  </button>
                  <button
                    className={cn(
                      "rounded px-3 py-2 text-xs font-black uppercase disabled:cursor-wait disabled:opacity-60",
                      isArchived
                        ? "bg-[#173a2f] text-[#66e4b0]"
                        : "bg-[#3a2528] text-[#ff9aa5]",
                    )}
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
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
