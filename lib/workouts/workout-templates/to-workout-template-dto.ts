import type { WorkoutTemplateRow } from "@/lib/db/schema";

import type { WorkoutTemplateDto } from "../dtos";
import { dateLabel } from "./date-label";
import { daysSince, workoutSessionPerformedAt } from "./last-performed";
import { toTemplateExerciseDto } from "./to-template-exercise-dto";
import type { TemplateDtoData } from "./types";

export function toWorkoutTemplateDto(
  template: WorkoutTemplateRow,
  data: TemplateDtoData,
): WorkoutTemplateDto {
  const templateExerciseRows =
    data.templateExercisesByTemplateId.get(template.id) ?? [];
  const lastSession = data.lastSessionByTemplateId.get(template.id);
  const lastSessionStats = lastSession
    ? data.sessionStatsBySessionId.get(lastSession.id)
    : undefined;
  const lastPerformedSession =
    data.lastPerformedSessionByTemplateId.get(template.id);
  const lastPerformedAt = lastPerformedSession
    ? workoutSessionPerformedAt(lastPerformedSession)
    : undefined;
  const now = new Date();

  return {
    id: template.id,
    slug: template.slug,
    name: template.name,
    focus: template.focus,
    estimatedDurationMinutes: template.estimatedDurationMinutes,
    exerciseCount: templateExerciseRows.length,
    ...(lastSessionStats
      ? {
          lastValidSetCount: lastSessionStats.validSetCount,
          lastVolumeKg: lastSessionStats.volumeKg,
        }
      : {}),
    ...(lastPerformedAt
      ? {
          lastPerformedAt: lastPerformedAt.toISOString(),
          lastPerformedLabel: dateLabel(lastPerformedAt, now),
          daysSinceLastPerformed: daysSince(lastPerformedAt, now),
        }
      : {}),
    exercises: templateExerciseRows.map((templateExercise) =>
      toTemplateExerciseDto(templateExercise, data.exerciseInfoById),
    ),
  };
}
