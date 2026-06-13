import type { NewTemplateExerciseRow } from "@/lib/db/schema";

import type {
  TemplateExercisePayloadDto,
  UpdateTemplateExercisePayloadDto,
} from "../dtos";

export function toNewTemplateExerciseRows(
  templateId: string,
  exercisePayloads: Array<
    TemplateExercisePayloadDto | UpdateTemplateExercisePayloadDto
  >,
  now: Date,
): NewTemplateExerciseRow[] {
  return exercisePayloads.map((exercisePayload) => ({
    id:
      "id" in exercisePayload && exercisePayload.id
        ? exercisePayload.id
        : undefined,
    templateId,
    exerciseId: exercisePayload.exerciseId,
    order: exercisePayload.order,
    plannedSets: exercisePayload.plannedSets,
    targetRepMin: exercisePayload.targetRepRange.min,
    targetRepMax: exercisePayload.targetRepRange.max,
    restSeconds: exercisePayload.restSeconds,
    note: exercisePayload.note,
    createdAt: now,
    updatedAt: now,
  }));
}
