import type { TemplateExerciseRow } from "@/lib/db/schema";

import type { TemplateExerciseDto } from "../dtos";

export function toTemplateExerciseDto(
  templateExercise: TemplateExerciseRow,
  exerciseNameById: Map<string, string>,
): TemplateExerciseDto {
  return {
    id: templateExercise.id,
    exerciseId: templateExercise.exerciseId,
    exerciseName:
      exerciseNameById.get(templateExercise.exerciseId) ??
      templateExercise.exerciseId,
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
