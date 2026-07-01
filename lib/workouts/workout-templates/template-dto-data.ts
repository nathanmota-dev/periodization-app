import type { WorkoutTemplateRow } from "@/lib/db/schema";

import { fetchExerciseNameById } from "./exercise-visibility";
import {
  fetchLastCompletedSessionsByTemplateId,
  fetchLastPerformedSessionsByTemplateId,
} from "./session-queries";
import { fetchSessionStats } from "./session-stats";
import {
  fetchTemplateExerciseRows,
  groupTemplateExercisesByTemplateId,
} from "./template-exercise-rows";
import type { TemplateDtoData } from "./types";

export async function fetchTemplateDtoData(
  userId: string,
  templates: WorkoutTemplateRow[],
): Promise<TemplateDtoData> {
  const templateIds = templates.map((template) => template.id);
  const templateExerciseRows = await fetchTemplateExerciseRows(templateIds);
  const exerciseNameById = await fetchExerciseNameById(
    templateExerciseRows.map((templateExercise) => templateExercise.exerciseId),
  );
  const lastSessionByTemplateId = await fetchLastCompletedSessionsByTemplateId(
    userId,
    templateIds,
  );
  const lastPerformedSessionByTemplateId =
    await fetchLastPerformedSessionsByTemplateId(userId, templateIds);
  const sessionStatsBySessionId = await fetchSessionStats(
    [...lastSessionByTemplateId.values()].map((session) => session.id),
  );

  return {
    templateExercisesByTemplateId: groupTemplateExercisesByTemplateId(
      templateExerciseRows,
    ),
    exerciseNameById,
    lastSessionByTemplateId,
    lastPerformedSessionByTemplateId,
    sessionStatsBySessionId,
  };
}
