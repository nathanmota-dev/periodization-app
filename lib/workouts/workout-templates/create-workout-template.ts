import { db } from "@/lib/db";
import { templateExercises, workoutTemplates } from "@/lib/db/schema";

import type {
  CreateWorkoutTemplatePayloadDto,
  WorkoutTemplateResponseDto,
} from "../dtos";
import { requireWorkoutUser } from "./auth";
import { DEFAULT_ESTIMATED_DURATION_MINUTES } from "./constants";
import { assertExercisesVisible } from "./exercise-visibility";
import { uniqueTemplateSlug } from "./slugs";
import { fetchTemplateDtoData } from "./template-dto-data";
import { toNewTemplateExerciseRows } from "./template-exercise-rows";
import { toWorkoutTemplateDto } from "./template-mappers";

export async function createWorkoutTemplate(
  payload: CreateWorkoutTemplatePayloadDto,
): Promise<WorkoutTemplateResponseDto> {
  const user = await requireWorkoutUser();
  await assertExercisesVisible(
    user.id,
    payload.exercises.map((exercise) => exercise.exerciseId),
  );

  const now = new Date();
  const slug = await uniqueTemplateSlug(user.id, payload.name);
  const template = await db.transaction(async (tx) => {
    const [createdTemplate] = await tx
      .insert(workoutTemplates)
      .values({
        userId: user.id,
        slug,
        name: payload.name,
        focus: payload.focus,
        estimatedDurationMinutes:
          payload.estimatedDurationMinutes ??
          DEFAULT_ESTIMATED_DURATION_MINUTES,
        createdAt: now,
        updatedAt: now,
      })
      .returning();

    await tx.insert(templateExercises).values(
      toNewTemplateExerciseRows(createdTemplate.id, payload.exercises, now),
    );

    return createdTemplate;
  });
  const data = await fetchTemplateDtoData(user.id, [template]);

  return {
    template: toWorkoutTemplateDto(template, data),
  };
}
