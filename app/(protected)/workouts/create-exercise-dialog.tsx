"use client";

import { useState, type FormEvent } from "react";

import { parseApiResponse, toUserMessage } from "@/app/client-api";
import { MuscleThumb } from "@/app/components/body-map";
import { Dialog } from "@/app/components/dialog";
import {
  buttonClass,
  chipClass,
  Field,
  fieldClass,
  Notice,
} from "@/app/components/ui";
import { displayTerm } from "@/app/plates";
import type { ExerciseDto, ExerciseResponseDto } from "@/lib/exercises/dtos";

/** Same spelling as the global catalog, so filters group them together. */
const muscleGroups = [
  "Peito",
  "Costas",
  "Ombro",
  "Biceps",
  "Triceps",
  "Quadriceps",
  "Posterior",
  "Gluteo",
  "Panturrilha",
  "Abdomen",
];

const equipmentOptions = [
  "Barra",
  "Halteres",
  "Maquina",
  "Cabo",
  "Smith",
  "Peso corporal",
];

function CreateExerciseForm({
  initialName,
  onCreated,
}: {
  initialName: string;
  onCreated: (exercise: ExerciseDto) => void;
}) {
  const [name, setName] = useState(initialName);
  const [muscleGroup, setMuscleGroup] = useState("");
  const [equipment, setEquipment] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSaving) {
      return;
    }

    setIsSaving(true);
    setError(null);

    try {
      const response = await fetch("/api/exercises", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), muscleGroup, equipment }),
      });
      const result = await parseApiResponse<ExerciseResponseDto>(response);

      onCreated(result.exercise);
    } catch (submitError) {
      setError(toUserMessage(submitError));
      setIsSaving(false);
    }
  }

  return (
    <form className="grid gap-5" onSubmit={handleSubmit}>
      <Field label="Nome">
        <input
          className={fieldClass}
          maxLength={120}
          onChange={(event) => setName(event.target.value)}
          required
          value={name}
        />
      </Field>

      <fieldset>
        <legend className="mb-2 text-[13px] font-semibold text-chalk-2">
          Músculo principal
        </legend>
        <div className="flex flex-wrap gap-2">
          {muscleGroups.map((group) => (
            <button
              aria-pressed={muscleGroup === group}
              className={chipClass(muscleGroup === group, "pl-1.5")}
              key={group}
              onClick={() => setMuscleGroup(group)}
              type="button"
            >
              <MuscleThumb
                className="size-7! rounded-full! bg-surface-3!"
                muscleGroup={group}
              />
              {displayTerm(group)}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-[13px] font-semibold text-chalk-2">
          Equipamento
        </legend>
        <div className="flex flex-wrap gap-2">
          {equipmentOptions.map((option) => (
            <button
              aria-pressed={equipment === option}
              className={chipClass(equipment === option)}
              key={option}
              onClick={() => setEquipment(option)}
              type="button"
            >
              {displayTerm(option)}
            </button>
          ))}
        </div>
      </fieldset>

      {error ? <Notice>{error}</Notice> : null}

      <button
        className={buttonClass({ size: "lg" })}
        disabled={!name.trim() || !muscleGroup || !equipment || isSaving}
        type="submit"
      >
        {isSaving ? "Criando..." : "Criar e adicionar"}
      </button>
    </form>
  );
}

export function CreateExerciseDialog({
  initialName,
  onClose,
  onCreated,
  open,
}: {
  initialName: string;
  onClose: () => void;
  onCreated: (exercise: ExerciseDto) => void;
  open: boolean;
}) {
  return (
    <Dialog onClose={onClose} open={open} title="Novo exercício">
      <CreateExerciseForm initialName={initialName} onCreated={onCreated} />
    </Dialog>
  );
}
