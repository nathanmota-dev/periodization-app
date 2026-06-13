import type { TemplateExerciseRow } from "@/lib/db/schema";

import type { ReorderTemplateExercisesPayloadDto } from "../dtos";
import { invalidTemplateExercisesError } from "./errors";

export function assertReorderMatchesExistingExercises(
  payload: ReorderTemplateExercisesPayloadDto,
  existingTemplateExercises: TemplateExerciseRow[],
) {
  const expectedIds = new Set(
    existingTemplateExercises.map((templateExercise) => templateExercise.id),
  );
  const receivedIds = new Set(payload.templateExerciseIds);
  const missingIds = [...expectedIds].filter((id) => !receivedIds.has(id));
  const unknownIds = [...receivedIds].filter((id) => !expectedIds.has(id));

  if (missingIds.length || unknownIds.length) {
    throw invalidTemplateExercisesError(
      "Reorder payload must contain every template exercise id exactly once.",
      {
        missingTemplateExerciseIds: missingIds,
        unknownTemplateExerciseIds: unknownIds,
      },
    );
  }
}
