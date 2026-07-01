import { and, asc, eq, isNull } from "drizzle-orm";

import { db } from "@/lib/db";
import { workoutTemplates } from "@/lib/db/schema";

import type { ListWorkoutTemplatesResponseDto } from "../dtos";
import { requireWorkoutUser } from "./auth";
import { fetchActiveSession } from "./fetch-active-session";
import { workoutSessionPerformedAt } from "./last-performed";
import { fetchTemplateDtoData } from "./template-dto-data";
import { toWorkoutTemplateDto } from "./template-mappers";

function compareTemplatesByLastPerformed(
  left: typeof workoutTemplates.$inferSelect,
  right: typeof workoutTemplates.$inferSelect,
  data: Awaited<ReturnType<typeof fetchTemplateDtoData>>,
) {
  const leftLastPerformed = data.lastPerformedSessionByTemplateId.get(left.id);
  const rightLastPerformed = data.lastPerformedSessionByTemplateId.get(right.id);
  const leftTime = leftLastPerformed
    ? workoutSessionPerformedAt(leftLastPerformed).getTime()
    : 0;
  const rightTime = rightLastPerformed
    ? workoutSessionPerformedAt(rightLastPerformed).getTime()
    : 0;

  if (leftTime !== rightTime) {
    return leftTime - rightTime;
  }

  return left.createdAt.getTime() - right.createdAt.getTime();
}

export async function listWorkoutTemplates(): Promise<ListWorkoutTemplatesResponseDto> {
  const user = await requireWorkoutUser();
  const templates = await db
    .select()
    .from(workoutTemplates)
    .where(
      and(
        eq(workoutTemplates.userId, user.id),
        isNull(workoutTemplates.archivedAt),
      ),
    )
    .orderBy(asc(workoutTemplates.createdAt));
  const data = await fetchTemplateDtoData(user.id, templates);
  const sortedTemplates = [...templates].sort((left, right) =>
    compareTemplatesByLastPerformed(left, right, data),
  );
  const templateDtos = sortedTemplates.map((template) =>
    toWorkoutTemplateDto(template, data),
  );
  const exerciseCountByTemplateId = new Map(
    templateDtos.map((template) => [template.id, template.exerciseCount]),
  );
  const activeSession = await fetchActiveSession(
    user.id,
    exerciseCountByTemplateId,
  );

  return {
    activeSession,
    templates: templateDtos.map((template) => ({
      id: template.id,
      slug: template.slug,
      name: template.name,
      focus: template.focus,
      exerciseCount: template.exerciseCount,
      estimatedDurationMinutes: template.estimatedDurationMinutes,
      ...(template.lastPerformedAt === undefined
        ? {}
        : {
            lastPerformedAt: template.lastPerformedAt,
            lastPerformedLabel: template.lastPerformedLabel,
            daysSinceLastPerformed: template.daysSinceLastPerformed,
          }),
      ...(template.lastValidSetCount === undefined
        ? {}
        : { lastValidSetCount: template.lastValidSetCount }),
    })),
  };
}
