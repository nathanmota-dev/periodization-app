import { and, eq, isNull } from "drizzle-orm";

import { db } from "@/lib/db";
import {
  templateExercises,
  workoutTemplates,
  type NewWorkoutTemplateRow,
} from "@/lib/db/schema";

import type {
  UpdateWorkoutTemplatePayloadDto,
  WorkoutTemplateResponseDto,
} from "../dtos";
import { assertPatchExerciseIdsBelongToTemplate } from "./assert-patch-exercise-ids-belong-to-template";
import { requireWorkoutUser } from "./auth";
import { templateNotFoundError } from "./errors";
import { assertExercisesVisible } from "./exercise-visibility";
import { uniqueTemplateSlug } from "./slugs";
import { fetchTemplateDtoData } from "./template-dto-data";
import {
  fetchTemplateExerciseRows,
  toNewTemplateExerciseRows,
} from "./template-exercise-rows";
import { toWorkoutTemplateDto } from "./template-mappers";
import { fetchTemplateOrThrow } from "./template-queries";

export async function updateWorkoutTemplate(
  templateId: string,
  payload: UpdateWorkoutTemplatePayloadDto,
): Promise<WorkoutTemplateResponseDto> {
  const user = await requireWorkoutUser();
  await fetchTemplateOrThrow(user.id, templateId);

  if (payload.exercises) {
    await assertExercisesVisible(
      user.id,
      payload.exercises.map((exercise) => exercise.exerciseId),
    );
  }

  const now = new Date();
  const existingTemplateExercises = await fetchTemplateExerciseRows([
    templateId,
  ]);

  if (payload.exercises) {
    assertPatchExerciseIdsBelongToTemplate(
      payload.exercises,
      existingTemplateExercises,
    );
  }

  const values: Partial<NewWorkoutTemplateRow> = {
    updatedAt: now,
  };

  if (payload.name !== undefined) {
    values.name = payload.name;
    values.slug = await uniqueTemplateSlug(user.id, payload.name, templateId);
  }

  if (payload.focus !== undefined) {
    values.focus = payload.focus;
  }

  if (payload.estimatedDurationMinutes !== undefined) {
    values.estimatedDurationMinutes = payload.estimatedDurationMinutes;
  }

  const template = await db.transaction(async (tx) => {
    const [updatedTemplate] = await tx
      .update(workoutTemplates)
      .set(values)
      .where(
        and(
          eq(workoutTemplates.id, templateId),
          eq(workoutTemplates.userId, user.id),
          isNull(workoutTemplates.archivedAt),
        ),
      )
      .returning();

    if (!updatedTemplate) {
      throw templateNotFoundError(templateId);
    }

    if (payload.exercises) {
      await tx
        .delete(templateExercises)
        .where(eq(templateExercises.templateId, templateId));

      const exerciseRows = toNewTemplateExerciseRows(
        templateId,
        payload.exercises,
        now,
      );

      if (exerciseRows.length) {
        await tx.insert(templateExercises).values(exerciseRows);
      }
    }

    return updatedTemplate;
  });
  const data = await fetchTemplateDtoData(user.id, [template]);

  return {
    template: toWorkoutTemplateDto(template, data),
  };
}
