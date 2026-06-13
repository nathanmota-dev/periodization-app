import { db } from "@/lib/db";
import { templateExercises, workoutTemplates } from "@/lib/db/schema";

import type {
  DuplicateWorkoutTemplatePayloadDto,
  WorkoutTemplateResponseDto,
} from "../dtos";
import { requireWorkoutUser } from "./auth";
import { uniqueTemplateSlug } from "./slugs";
import { fetchTemplateDtoData } from "./template-dto-data";
import { fetchTemplateExerciseRows } from "./template-exercise-rows";
import { toWorkoutTemplateDto } from "./template-mappers";
import { fetchTemplateOrThrow } from "./template-queries";

export async function duplicateWorkoutTemplate(
  templateId: string,
  payload: DuplicateWorkoutTemplatePayloadDto,
): Promise<WorkoutTemplateResponseDto> {
  const user = await requireWorkoutUser();
  const sourceTemplate = await fetchTemplateOrThrow(user.id, templateId);
  const sourceExercises = await fetchTemplateExerciseRows([templateId]);
  const now = new Date();
  const name = payload.name ?? `${sourceTemplate.name} Copy`;
  const slug = await uniqueTemplateSlug(user.id, name);
  const template = await db.transaction(async (tx) => {
    const [duplicatedTemplate] = await tx
      .insert(workoutTemplates)
      .values({
        userId: user.id,
        slug,
        name,
        focus: sourceTemplate.focus,
        estimatedDurationMinutes: sourceTemplate.estimatedDurationMinutes,
        createdAt: now,
        updatedAt: now,
      })
      .returning();

    if (sourceExercises.length) {
      await tx.insert(templateExercises).values(
        sourceExercises.map((templateExercise) => ({
          templateId: duplicatedTemplate.id,
          exerciseId: templateExercise.exerciseId,
          order: templateExercise.order,
          plannedSets: templateExercise.plannedSets,
          targetRepMin: templateExercise.targetRepMin,
          targetRepMax: templateExercise.targetRepMax,
          restSeconds: templateExercise.restSeconds,
          note: templateExercise.note,
          createdAt: now,
          updatedAt: now,
        })),
      );
    }

    return duplicatedTemplate;
  });
  const data = await fetchTemplateDtoData(user.id, [template]);

  return {
    template: toWorkoutTemplateDto(template, data),
  };
}
