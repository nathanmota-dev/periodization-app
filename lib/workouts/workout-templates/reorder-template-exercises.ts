import { and, eq } from "drizzle-orm";

import { db } from "@/lib/db";
import {
  templateExercises,
  workoutTemplates,
} from "@/lib/db/schema";

import type {
  ReorderTemplateExercisesPayloadDto,
  WorkoutTemplateResponseDto,
} from "../dtos";
import { assertReorderMatchesExistingExercises } from "./assert-reorder-matches-existing-exercises";
import { requireWorkoutUser } from "./auth";
import { fetchTemplateDtoData } from "./template-dto-data";
import { fetchTemplateExerciseRows } from "./template-exercise-rows";
import { toWorkoutTemplateDto } from "./template-mappers";
import { fetchTemplateOrThrow } from "./template-queries";

export async function reorderTemplateExercises(
  templateId: string,
  payload: ReorderTemplateExercisesPayloadDto,
): Promise<WorkoutTemplateResponseDto> {
  const user = await requireWorkoutUser();
  const template = await fetchTemplateOrThrow(user.id, templateId);
  const existingTemplateExercises = await fetchTemplateExerciseRows([
    templateId,
  ]);

  assertReorderMatchesExistingExercises(payload, existingTemplateExercises);

  const now = new Date();
  await db.transaction(async (tx) => {
    for (const [
      index,
      templateExerciseId,
    ] of payload.templateExerciseIds.entries()) {
      await tx
        .update(templateExercises)
        .set({
          order: -(index + 1),
          updatedAt: now,
        })
        .where(
          and(
            eq(templateExercises.id, templateExerciseId),
            eq(templateExercises.templateId, templateId),
          ),
        );
    }

    for (const [
      index,
      templateExerciseId,
    ] of payload.templateExerciseIds.entries()) {
      await tx
        .update(templateExercises)
        .set({
          order: index,
          updatedAt: now,
        })
        .where(
          and(
            eq(templateExercises.id, templateExerciseId),
            eq(templateExercises.templateId, templateId),
          ),
        );
    }

    await tx
      .update(workoutTemplates)
      .set({
        updatedAt: now,
      })
      .where(eq(workoutTemplates.id, templateId));
  });

  const data = await fetchTemplateDtoData(user.id, [template]);

  return {
    template: toWorkoutTemplateDto(
      {
        ...template,
        updatedAt: now,
      },
      data,
    ),
  };
}
