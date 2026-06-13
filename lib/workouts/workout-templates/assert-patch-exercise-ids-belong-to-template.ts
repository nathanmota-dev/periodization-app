import type { TemplateExerciseRow } from "@/lib/db/schema";

import type { UpdateTemplateExercisePayloadDto } from "../dtos";
import { invalidTemplateExercisesError } from "./errors";

export function assertPatchExerciseIdsBelongToTemplate(
  payloadExercises: UpdateTemplateExercisePayloadDto[],
  existingTemplateExercises: TemplateExerciseRow[],
) {
  const existingIds = new Set(
    existingTemplateExercises.map((templateExercise) => templateExercise.id),
  );
  const unknownIds = payloadExercises
    .map((templateExercise) => templateExercise.id)
    .filter((id): id is string => Boolean(id && !existingIds.has(id)));

  if (unknownIds.length) {
    throw invalidTemplateExercisesError(
      "Template exercise ids must belong to the requested template.",
      {
        templateExerciseIds: unknownIds,
      },
    );
  }
}
