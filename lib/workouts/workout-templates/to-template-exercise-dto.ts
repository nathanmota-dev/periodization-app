import type { TemplateExerciseRow } from "@/lib/db/schema";

import type { TemplateExerciseDto } from "../dtos";
import type { TemplateExerciseInfo } from "./types";

export function toTemplateExerciseDto(
  templateExercise: TemplateExerciseRow,
  exerciseInfoById: Map<string, TemplateExerciseInfo>,
): TemplateExerciseDto {
  const exercise = exerciseInfoById.get(templateExercise.exerciseId);

  return {
    id: templateExercise.id,
    exerciseId: templateExercise.exerciseId,
    exerciseName: exercise?.name ?? templateExercise.exerciseId,
    muscleGroup: exercise?.muscleGroup,
    equipment: exercise?.equipment,
    order: templateExercise.order,
    plannedSets: templateExercise.plannedSets,
    targetRepRange: {
      min: templateExercise.targetRepMin,
      max: templateExercise.targetRepMax,
    },
    restSeconds: templateExercise.restSeconds,
    note: templateExercise.note ?? undefined,
  };
}
